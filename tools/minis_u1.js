// How hard are the minigames of chapters 1 to 5? Five made-up players with fixed dice play each of them many times.
//   node tools/minis_u1.js [--only strider,plate,float,runner,cicada,talk,moments] [--who ordinary,good] [--tries 60] [--seed 1] [--touch] [--set 'js to run first'] [--json out.json]
// Changes nothing in the game. --set is for trying out numbers before anybody writes them down, e.g. --set 'Scenes.defs.ch03plate.LAYERS.length=3'
//
// What a player knows: only what was in the picture `react` frames ago. What a player does: aims `err` pixels wrong (of the 480×432 picture,
// a bell curve). A moment that can be seen or heard coming (a beat, a bed rolling up) is not a reaction: there the error is err/2 frames.
// Clumsy and ordinary look away for 40 frames about every eight seconds. The hammer only hits A, seven times a second. The masher hits everything.
// first  = share of visits won at the first go     tries = goes until the first win (the game's own help included, given up after 8)
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1];},has=k=>process.argv.includes('--'+k);
const ONLY=(arg('only','strider,plate,float,runner,cicada,talk,moments')).split(','),WHO=arg('who','clumsy,ordinary,good,hammer,masher').split(','),TRIES=+arg('tries',60),SEED=+arg('seed',1);

function inPage(){
  const WHO={clumsy:{react:25,err:12,away:480,slip:.08},ordinary:{react:15,err:6,away:480,slip:.03},good:{react:9,err:3,away:0,slip:.005},hammer:{hammer:1},masher:{masher:1}};
  const bell=()=>{let a=0;for(let i=0;i<6;i++)a+=Math.random();return(a-3)*1.414;};   // mean 0, spread 1, never past 4.3
  let touch=false,fr=0;
  const step=async()=>{Main.step();if(++fr%64===0)await Test.flush();};
  const down=b=>{if(!Input.down[b])Input.press(b,touch?'touch':'keys');},up=b=>{if(Input.down[b])Input.release(b);},letGo=()=>{for(const b of['a','b','up','down','left','right'])up(b);Input.hold=null;Input.tap=null;};
  /** Fingers of somebody who only makes noise */
  const noise=(P,f)=>{if(P.hammer){if(f%8===0)down('a');if(f%8===3)up('a');return true;}
    if(P.masher){if(f%5===0){for(const b of['a','up','down','left','right'])up(b);down(pick(['a','a','up','down','left','right']));}return true;}return false;};
  /** Eyes that wander: true while looking somewhere else */
  const eyes=P=>{let n=0;return()=>{if(n>0){n--;return true;}if(P.away&&Math.random()<1/P.away)n=40;return false;};};
  const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:0;},pc=x=>Math.round(x*100)+'%',r1=x=>Math.round(x*10)/10;
  /** From a list of visits [[{win,f,…}…]…] to the four numbers everybody gets */
  const sum=V=>{const all=V.flat(),won=V.filter(v=>v.some(t=>t.win)),n=won.map(v=>v.findIndex(t=>t.win)+1);
    return{visits:V.length,first:pc(V.filter(v=>v[0].win).length/V.length),by3:pc(V.filter(v=>v.slice(0,3).some(t=>t.win)).length/V.length),by5:pc(V.filter(v=>v.slice(0,5).some(t=>t.win)).length/V.length),tries:won.length?r1(mean(n)):'never',sec:Math.round(mean(all.map(t=>t.f))/60)};};

  // ── THE REGATTA ──
  async function strider(P,N,seed){const V=[];
    for(let q=0;q<N;q++){Math.random=seeded(seed*1000+q);Scenes.push('strider',{must:true});const sc=Scenes.top,visit=[];await step();
      for(let tr=0;tr<8;tr++){sc.fresh('play');const go=sc.go,p=go.p,gone=eyes(P);let gap=null,beat=null,press=0,rel=0,ty=p.y,think=0,f0=0,places=[0,0,0,0,0],front=0;
        while(sc.st==='play'){f0++;const f=go.f+1;
          if(!noise(P,f0)&&!go.over){const away=gone();
            // rowing: one press planned for every ripple, a little wrong
            if(beat===null||f>beat+22){beat=Math.round((f+22)/44)*44;if(beat<0)beat=0;press=Math.random()<P.slip||away?1e9:Math.round(beat+bell()*P.err*.5);}
            // steering: think every now and then about what has been in the picture long enough
            if(f>0&&--think<=0&&!away){think=8+P.react;const v=Math.max(2,p.v),see=go.cam+240-v*P.react,L=go.obs.filter(o=>!o.gone&&o.x>p.x-24&&o.x<see);let best=1e9;
              for(let y=102;y<=196;y+=6){let c=Math.abs(y-p.y)*.06;for(const o of L){const dx=o.x-p.x,t=dx/v,at=p.y+clamp(y-p.y,-1.7*t,1.7*t),near=Math.abs(o.y-at);
                if('lwbf'.includes(o.k)){if(near<({l:6,w:9,b:22,f:8})[o.k]+6)c+=60*(1.2-dx/200);}else if(near<12)c-=o.k==='d'||o.k==='D'?3:5;}
                if(c<best){best=c;ty=y;}}ty+=bell()*P.err*.5;}
            const d=ty-p.y,m=touch?0:Math.abs(d)<3?0:Math.sign(d);
            if(!touch){if(m<0){up('down');down('up');}else if(m>0){up('up');down('down');}else{up('up');up('down');}
              if(f===press){down('a');rel=f+5;}else if(f===rel)up('a');}
            else{if(f===press-6)Input.hold=null;else if(f>=press&&f<press+30)Input.hold={x:240,y:clamp((ty+4)*2,160,420)};}   // one finger: down on the beat where you want to go, up before the next
          }
          await step();if(f>0&&!go.over)places[go.place()]++;if(go.place()===1&&!go.over)front++;
          if(gap===null&&go.riders.some(r=>r.end))gap=Math.round(p.x-Math.max(...go.riders.filter(r=>r!==p).map(r=>r.x)));}
        letGo();visit.push({win:sc.r.win,f:f0,gap,place:go.over.place,perf:go.perfects,row:go.strokes,bump:go.bumps,knot:go.knots,dew:go.dew/go.dewAll,front:front/f0});if(sc.r.win)break;}
      sc.finish({win:true,score:0,max:1,stars:0,title:'',lines:[]});sc.quit();V.push(visit);await step();}
    const A=V.map(v=>v[0]),L=A.filter(t=>!t.win),W=A.filter(t=>t.win);
    return Object.assign(sum(V),{leadWon:Math.round(med(W.map(t=>t.gap))),behindLost:Math.round(med(L.map(t=>t.gap))),place:r1(mean(A.map(t=>t.place))),strokes:Math.round(mean(A.map(t=>t.row)))+' of 78',perfect:Math.round(mean(A.map(t=>t.perf))),bumps:r1(mean(A.map(t=>t.bump))),knots:r1(mean(A.map(t=>t.knot))),dew:pc(mean(A.map(t=>t.dew))),inFront:pc(mean(A.map(t=>t.front)))});}

  // ── THE GIG ──
  async function cicada(P,N,seed){const V=[],LN=['left','down','up','right'];
    for(let q=0;q<N;q++){Math.random=seeded(seed*1000+q);Scenes.push('cicada',{must:true});const sc=Scenes.top,visit=[];await step();
      for(let tr=0;tr<8;tr++){sc.fresh('play');const go=sc.go,gone=eyes(P);let f0=0,plan=null,low=100,star=0,stars=0;
        if(!P.hammer&&!P.masher){plan=[];let last=-99;for(const n of go.notes){if(n.auto)continue;const tight=n.f-last<P.react+2;last=n.f;   // two notes closer together than you can think: a finger gets lost now and then
            if(Math.random()<P.slip*(tight?3:1))continue;plan.push({f:Math.round(n.f+1+bell()*P.err*.5),l:Math.random()<P.slip*(tight?1.5:.4)?rint(0,3):n.lane,n:Math.max(4,n.len)});}plan.sort((a,b)=>a.f-b.f);}
        let i=0,held=null,end=0;
        while(sc.st==='play'){f0++;const f=go.f+1;
          if(plan){const away=gone();if(held!==null&&f>=end){if(touch)Input.hold=null;else up(LN[held]);held=null;}
            while(i<plan.length&&plan[i].f<=f){const p=plan[i++];if(away)continue;if(held!==null&&!touch)up(LN[held]);held=p.l;end=f+p.n;if(touch)Input.hold={x:p.l*120+60+bell()*P.err,y:396};else down(LN[p.l]);break;}
            if(!go.easy){if(go.star>=1&&!star)star=f+P.react*2;if(star&&f>=star&&!away){go.unleash();star=0;stars++;}}}   // (the star is as big as a thumb: hitting it is no question)
          else noise(P,f0);
          await step();if(go.f>2773)low=Math.min(low,go.crowd);}
        letGo();visit.push({win:sc.r.win,f:f0,hit:go.hits/go.total,perf:go.perfects/go.total,low,crowd:go.crowd,part:go.part&&go.part[0],stars});if(sc.r.win)break;}
      sc.finish({win:true,score:0,max:1,stars:0,title:'',lines:[]});sc.quit();V.push(visit);await step();}
    const A=V.map(v=>v[0]),L=A.filter(t=>!t.win),by={};for(const t of L)by[t.part]=(by[t.part]||0)+1;
    return Object.assign(sum(V),{hit:pc(mean(A.map(t=>t.hit))),perfect:pc(mean(A.map(t=>t.perf))),lowestCrowd:Math.round(med(A.map(t=>t.low))),lostIn:by});}

  // ── THE TRUFFLE DREAM ──
  async function runner(P,N,seed){const V=[],W2={bed:22,clock:12};
    for(let q=0;q<N;q++){Math.random=seeded(seed*1000+q);Scenes.push('runner',{must:true});const sc=Scenes.top,visit=[];await step();sc.mode='play';sc.mt=0;sc.start();
      for(let tr=0;tr<8;tr++){const gone=eyes(P);let f0=0,faints=0,was='play',left=0,duck=0,plan=new Map(),hits=0,hh=sc.hearts,where='';
        while(sc.mode==='play'||sc.mode==='swoon'){f0++;
          if(sc.mode==='swoon'&&was!=='swoon'){faints++;plan=new Map();where=where||sc.sect();}was=sc.mode;if(sc.paused)sc.pause(false);
          if(!noise(P,f0)&&sc.mode==='play'){const away=gone(),c=sc.climb;
            if(left>0&&--left===0){up('a');up('left');up('right');if(touch&&!duck)Input.hold=null;}
            if(!away&&!c){
              let want=false;for(const o of sc.items){const dx=o.x-sc.x;if(dx<-40)continue;if(dx>178)break;if(!(o.k==='bed'||o.k==='clock'||o.k==='gap'||o.k==='spoon')||o.hit||o.bumped)continue;
                let m=plan.get(o);if(!m){m={seen:f0,e:bell()*P.err,hold:Math.round(16+bell()*P.err*.4),slip:Math.random()<P.slip,done:false};plan.set(o,m);}
                if(f0-m.seen<P.react||m.slip)continue;
                if(o.k==='spoon'){if(dx<46+m.e&&dx>-22+m.e*.4)want=true;continue;}
                const at=(o.k==='gap'?o.w/2+12:o.k==='bed'?46:36)+m.e;if(m.done||dx>at||dx<(o.k==='gap'?-o.w/2:-W2[o.k]))continue;
                if(sc.air){if(sc.h>8||sc.vh>0)continue;}   // still flying: press again just before the feet touch
                m.done=true;left=Math.max(4,m.hold);if(touch)Input.hold={x:300,y:120};else{up('a');down('a');}}
              if(want!==!!duck){duck=want?1:0;if(touch){if(!left)Input.hold=want?{x:300,y:390}:null;}else if(want)down('down');else up('down');}}
            else if(!away&&c&&c.hop>=1&&!left){if(duck){duck=0;up('down');Input.hold=null;}
              const next=s=>{let b=1e9;for(const o of c.rows)if(!o.hit&&(o.k==='x'||o.k==='s')&&o.side===s&&o.d-c.d>-12)b=Math.min(b,o.d-c.d);return b;},a=next(c.side),b=next(-c.side),k='r'+a;
              if(a<138-2.4*P.react){const id='c'+Math.round(a+c.d);let m=plan.get(id);if(!m){m={at:74+bell()*P.err*1.5,slip:Math.random()<P.slip};plan.set(id,m);}
                if(!m.slip&&a<m.at&&(b>a+12||b>90)){left=4;if(touch)Input.hold={x:c.side>0?80:400,y:300};else down(c.side>0?'left':'right');}}}}
          await step();if(sc.hearts<hh)hits+=hh-sc.hearts;hh=sc.hearts;}
        letGo();const win=sc.mode==='outro';visit.push({win,f:f0,faints,hits,hearts:sc.hearts,at:sc.progress(),where});if(win)break;while(sc.mt<=30)await step();sc.another();}
      sc.finish(true);V.push(visit);await step();}
    const A=V.map(v=>v[0]),by={};for(const t of A)if(t.where)by[t.where]=(by[t.where]||0)+1;
    return Object.assign(sum(V),{noFaint:pc(A.filter(t=>t.win&&!t.faints).length/A.length),hits:r1(mean(A.map(t=>t.hits))),gotTo:pc(med(A.map(t=>t.at))),firstFaintIn:by});}

  // ── PLATING ──
  async function plate(P,N,seed){const V=[],S=[];
    for(let q=0;q<N;q++){Math.random=seeded(seed*1000+q);let res=null;Scenes.push('ch03plate',{must:true}).then(r=>res=r);const sc=Scenes.top,gone=eyes(P);let f0=0,at=null,i=-1,st='';
      while(!res&&f0<6000){f0++;if(sc.state==='end'){letGo();if(sc.end>40){down('a');}await step();up('a');continue;}
        if(!noise(P,f0)){const away=gone();up('a');if(sc.state==='go'&&(st!=='go'||i!==sc.i)){at=null;i=sc.i;}st=sc.state;
          if(sc.state==='go'&&!away&&sc.t>P.react){   // looks for the next time the food passes over the pile, and presses then, a little wrong
            if(at===null){const sp=.028+sc.i*.007,cx=sc.stack.length?sc.stack[sc.stack.length-1].x:240;let t=sc.t+P.react;for(let k=0;k<600;k++,t++){const a=240+Math.sin(t*sp)*150-cx,b=240+Math.sin((t+1)*sp)*150-cx;if(a*b<=0)break;}at=Math.round(t+bell()*P.err*.5);}
            if(sc.t+1>=at){if(touch)Input.tap={x:240,y:300};else down('a');at=1e9;}}}
        await step();if(sc.state==='go'&&at===1e9&&sc.t<3)at=null;}
      letGo();V.push([{win:!!(res&&res.win),f:f0}]);S.push({s:res?res.score:0,m:sc.miss});await step();}
    return Object.assign(sum(V),{score:r1(mean(S.map(s=>s.s)))+' of 12',standsUp:pc(S.filter(s=>s.s>=11).length/N),splats:r1(mean(S.map(s=>s.m)))});}

  // ── THE QUICK WAY DOWN ── nothing to win: how many spores, how long
  async function float(P,N,seed){const G=[];let F=0;
    for(let q=0;q<N;q++){Math.random=seeded(seed*1000+q);let res=null;Scenes.push('ch03float',{}).then(r=>res=r);const sc=Scenes.top,gone=eyes(P);let f0=0,tx=120,k=0;
      while(!res&&f0<4000){f0++;if(!noise(P,f0)&&!sc.down){if(!gone()&&--k<=0){k=P.react;const s=sc.sp.filter(s=>!s.got&&s.y>sc.y+12+P.react*1.3&&s.y<sc.y+130).sort((a,b)=>a.y-b.y)[0];if(s)tx=s.x+bell()*P.err*.5;}
          const d=tx-sc.x-sc.vx*9;up('left');up('right');if(Math.abs(d)>5)down(d<0?'left':'right');}await step();}
      letGo();G.push(sc.got);F+=f0;await step();}
    return{visits:N,spores:Math.round(mean(G))+' of 60',sec:Math.round(F/N/60),first:'cannot be lost'};}

  // ── questions with a right answer ── somebody who picks any answer: how many picks until it is over
  async function talk(N,seed){const out={},ask=async(name,least,set,fn)=>{const n=[];for(let q=0;q<N;q++){Math.random=seeded(seed*1000+q);await set();Test.fast=true;let k=0;const old=Test.pick;Test.pick=a=>{k++;return rint(0,a.choices.length-1);};
        let done=false;Script.run(fn).then(()=>done=true);let f=0;while(!done&&f++<9000)await step();Test.pick=old;Test.fast=false;n.push(done?k:NaN);}
      const ok=n.filter(x=>x===x);out[name]={visits:N,through:pc(ok.length/N),leastPicks:least,picks:r1(mean(ok)),atOnce:pc(ok.filter(x=>x===least).length/N),worst:Math.max(...ok)};};
    await ask('ch01 what beats what',3,()=>Test.start({map:'school'in MAPS?'school':'c1_school',party:[['stag',9]],flags:{schoolHi:1,schoolPrize:1}}).catch(()=>{}),s=>quiz(s));
    await ask('ch05 feeding the babies',3,()=>Test.start({map:Object.keys(MAPS).find(m=>MAPS[m].npcs.some(n=>n.id==='ch05_matron')),party:[['stag',30]],quest:'c5_nurse'}),s=>c5Matron(s));
    return out;}

  // ── moments ── how long they last for somebody who taps as soon as anything happens, who reads, and who does nothing
  async function moments(){const out={};for(const[n,map]of[['ch04_window','high'],['ch04_below','highstage'],['ch04_fall','high'],['ch05_tale','high'],['ch05_trip','high']]){const T={};
      for(const how of['taps','reads','sits']){Math.random=seeded(3);await Test.start({map,party:[['stag',12]]});let done=false;Scenes.push(n,{}).then(()=>done=true);let f=0,k=0,last=-1;const sc=Scenes.top;
        while(!done&&f++<4000){const line=sc.i;if(line!==last){last=line;k=0;}k++;
          const L=n==='ch04_window'?sc.lines[line]&&sc.lines[line][1]:n==='ch04_below'?sc.LINES[line]:n==='ch05_tale'?C5_LINES[line]:'';
          if(how==='taps'&&f%10===0){Input.tap={x:240,y:300};}
          if(how==='reads'&&L&&k===40+Math.round(L.length*4))down('a');else up('a');await step();}
        T[how]=done?Math.round(f/60)+' s':'never ends';}out[n]=T;letGo();}return out;}

  window.M={strider,cicada,runner,plate,float,talk,moments,WHO,touch:v=>{touch=v;}};
}

(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:480,height:864}});p.setDefaultTimeout(0);let bad=0;p.on('pageerror',e=>{bad++;console.log('PAGEERROR',e.message);});p.on('console',m=>{if(m.type()==='error'){bad++;console.log('[error]',m.text());}});
  await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?test'+(has('touch')?'&touch':''));await p.waitForFunction(()=>window.Test&&Test.manual);
  await p.evaluate('('+inPage+')()');await p.evaluate(t=>M.touch(t),has('touch'));
  const HOME={strider:{map:'murkypond',x:46,y:56},plate:{map:'inn_spore'},float:{map:'sporeham'},runner:{map:'high',flags:{c4_in:1,c4_done:1}},cicada:{map:'highstage',flags:{c4_done:1}}},out={};
  if(has('set'))await p.evaluate(arg('set'));
  for(const g of ONLY){out[g]={};const show=(w,r)=>{out[g][w]=r;console.log((g+' '+w).padEnd(26),Object.entries(r).map(([k,v])=>k+' '+(typeof v==='object'?JSON.stringify(v):v)).join(' · '));};
    if(g==='talk'||g==='moments'){const r=await p.evaluate(([g,n,s])=>M[g](n,s),[g,TRIES,SEED]);for(const k in r)show(k,r[k]);continue;}
    for(const w of WHO){const t0=Date.now(),r=await p.evaluate(async([g,w,n,s,h])=>{await Test.start(Object.assign({party:[['stag',12]]},h));World.ents=World.ents.filter(e=>e.kind!=='bug');return M[g](M.WHO[w],n,s);},[g,w,TRIES,SEED,HOME[g]]);r.took=Math.round((Date.now()-t0)/1000)+'s';show(w,r);}}
  if(has('json'))fs.writeFileSync(arg('json'),JSON.stringify(out,null,1));await b.close();process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(2);});
