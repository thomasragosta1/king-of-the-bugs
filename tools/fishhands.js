'use strict';
// Simulated hands for the dive (js/world/dive.js), without a picture: how many come up, how big they are, how long it takes, for people of every kind.
//   node tools/fishhands.js                          every hand, Murky Pond, 200 dives each: the table of docs/ENGINE.md
//   node tools/fishhands.js --water lilyport --hand normal,good --n 100
//   node tools/fishhands.js --meet                   how many dives until somebody has met every kind of bug in a water
//   node tools/fishhands.js --calm                   with "Timing hits" off
// Other tools take the hands from here: require('./fishhands.js').page is a function that runs in the page and leaves window.Hands there: Hands.make('good') gives f(d) → {v: turns a second, hit, held} for this frame.
// What a hand knows is what was on the screen a moment ago (re). It stops a little too high or too low, and its speed wobbles.
const path=require('path');
const NAMES=['rolls1','rolls2','clumsy','normal','good','hangs','nothing','held','taps','crawls','creeps','slowtaps','rhythm','rhythm2'];
// The last five don't look at the picture at all: they only wind slowly, press slowly, or stop every so often. None of them may be better than somebody who looks.
function page(){const R=(a,b)=>a+Math.random()*(b-a),P=p=>Math.random()<p,G=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return(u-3)*1.41;};
  /** v: turns a second · re: frames until it knows · will: how often it stops for a big one, wrong: and for somebody who would have come anyway · off: how far above or below it stops · pat: how long it waits there, once it's there · eyes, tell: how often it understands the eyes (and holds still for that long), and the one who wants to chase it · yank: how often it tries the ring, sd: by how many frames it misses */
  const S={clumsy:{v:1,re:30,will:.4,wrong:.3,off:44,pat:40,eyes:.3,hold:[20,100],tell:.15,yank:.5,sd:17},normal:{v:2,re:18,will:.55,wrong:.06,off:26,pat:62,eyes:.55,hold:[50,150],tell:.6,yank:.8,sd:9},good:{v:2.3,re:11,will:.94,wrong:.2,off:11,pat:105,eyes:.8,hold:[90,260],tell:.95,yank:.95,sd:4}};
  window.Hands={SKILL:S,make(name){const w0=R(0,9),wob=d=>1+.16*Math.sin(d.t*.09+w0)+.08*Math.sin(d.t*.31);
    if(name==='nothing')return()=>({v:0});if(name==='held')return()=>({v:0,held:true});
    if(name==='rolls1'||name==='rolls2'){const v=name==='rolls1'?R(.95,1.35):R(1.6,2.2);return d=>({v:d.t<14?0:v*wob(d)});}
    if(name==='crawls'||name==='creeps'){const v=name==='crawls'?R(.42,.62):R(.2,.36);return d=>({v:d.t<14?0:v*wob(d)});}
    // a second and a half of winding, a second and a half of nothing · one second and one second. Whoever is there or isn't
    if(name==='rhythm'||name==='rhythm2'){const on=name==='rhythm'?R(70,110):R(45,65),off=name==='rhythm'?R(80,110):R(50,70),v=R(1.7,2.3);let n=0;return d=>{if(!d.plunged)return{v:0};n++;return{v:n%(on+off)<on?v*wob(d):0};};}
    if(name==='taps'||name==='slowtaps'){let n=0;const p=name==='taps'?R(7.5,10):R(34,48);return d=>{n++;const hit=n>=p;if(hit)n-=p;return{v:0,hit};};}
    if(name==='hangs'){const stay=R(200,330);let n=0;return d=>{if(d.plunged!==false&&d.t>70)n++;return{v:n>stay?1.7*wob(d):0};};}
    const s=S[name],mem=[],mind={};let goal=null,t0=0,g0=0,off=0,at=null,see={},pull=null,dig=name==='good'&&P(.3);
    return d=>{mem.push({y:d.y,n:d.chain.length,b:d.bugs.map(b=>({n:b.n,y:b.y,x:b.x,st:b.st,shy:b.shy,no:b.mind<0,lie:b.st==='lie'})),g:d.guard&&d.guard.st,big:d.big&&d.big.st,u:d.top&&d.top.st});if(mem.length>s.re)mem.shift();const m=mem[0],y=d.y;
      if(d.st==='yank'){if(pull===null)pull=P(s.yank)?G()*s.sd:999;const h=d.ring.u-d.ring.at>=pull;if(h)pull=999;return{v:d.ring.t<20?s.v*.5:0,hit:h};}
      if(d.st!=='dive'||!d.plunged||d.t<s.re)return{v:0};const v=s.v*wob(d);
      if(!d.chain.length&&d.t<150)return{v:name==='clumsy'?v:0};     // it waits for the first one
      if(m.g==='tell'){if(see.g===undefined)see.g=P(s.tell);if(see.g){const a=d.guard.aim;return{v:a!==undefined&&a<d.T.y-16?0:v};}}
      if(m.big==='pull'){if(see.p!==d.big.pulls){see.p=d.big.pulls;see.q=P(s.tell);}if(see.q)return{v:0};}
      if(m.big==='eyes'){if(see.e===undefined)see.e=P(s.eyes)?R(...s.hold):0;return{v:see.e-->0?0:v};}
      if(dig&&d.life<d.all*.72)dig=false;if(dig){const t=m.b.find(b=>b.lie&&b.y>y-30);if(!t)dig=false;else return{v:0};}
      if(goal){const b=m.b.find(b=>b.n===goal);if(!b||b.st==='on'||b.no||d.t-t0>s.pat+(name==='good'&&d.fresh<.3?20:0)&&b.st==='live'||b.y>y+70||d.t-g0>400)goal=null;else{const to=b.y+off,e=y-to;if(e>8)t0=d.t;if(d.fresh<.2&&e>-40)return{v:s.v*.5};return{v:e>8?Math.min(v,.5+e*.035):0};}}
      const next=m.b.filter(b=>!b.lie&&b.st==='live'&&!b.no&&!mind[b.n]&&b.y<y+14&&b.y>y-105).sort((a,b)=>b.y-a.y);for(const b of next){mind[b.n]=1;if(P(b.shy?s.will:s.wrong)){goal=b.n;t0=g0=d.t;off=G()*s.off+6;break;}}
      return{v};};}};}
module.exports={page,NAMES};
if(require.main===module){const{chromium}=require('playwright');const A={};process.argv.slice(2).forEach((a,i,l)=>{if(a.startsWith('--'))A[a.slice(2)]=l[i+1]&&!l[i+1].startsWith('--')?l[i+1]:true;});
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:480,height:432}});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));await p.goto('file://'+path.join(A.root||path.join(__dirname,'..'),'index.html')+'?test');await p.waitForFunction(()=>window.Test&&Test.manual);
  await p.evaluate(page);const cfg={waters:(A.water||'murkypond').split(','),hands:A.hand?A.hand.split(','):NAMES,n:+(A.n||200),calm:!!A.calm,K:A.K||''};
  const out=await p.evaluate(async cfg=>{await Test.start({map:'murkypond',x:10,y:3,dir:'right',party:[['stag',9]],items:{crumbrod:1}});Opts.timing=!cfg.calm;if(cfg.K)(0,eval)(cfg.K);const L=Fish.log(),NC={q:0,v:0,s:1,lean:null,held:false,still:99};
    const play=(W,name,o={})=>{const d=Dive.make(Object.assign({water:W},o)),f=Hands.make(name);let owe=0,t=0,eyes=0,big=0;while(d.st!=='out'&&t<3000){t++;const a=f(d)||{},q=Math.min(4/60,(a.v||0)/60);if(d.big&&d.big.st==='eyes')eyes=1;Dive.step(d,Object.assign({},NC,{q,v:q*60,held:!!(q||a.held),press:!!a.held}),!!a.hit,false);d.parts.length=0;}
      if(t>=3000)return{stuck:1,n:d.chain.length};const H=Dive.haul(d),B=H.filter(h=>h.w.k==='bug');return{n:B.length,all:H.length,H:B,things:H.length-B.length,t:d.t+o.over|0||d.t,frames:t,clean:B.filter(h=>h.clean).length,lost:d.lost,giant:B.some(h=>h.w.giant),eyes,yank:d.yank,wary:d.chain.filter(c=>c.shy).length,gold:B.some(h=>h.w.gold),max:Math.max(0,...B.map(h=>h.mm)),ids:B.map(h=>h.w.id)};};
    window._play=play;const res=[];
    for(const id of cfg.waters)for(const h of cfg.hands){const W=WATERS[id],r=[];L.dives=20;for(let i=0;i<cfg.n;i++)r.push(play(W,h));const G_=[];const big=W.bugs.filter(q=>cond(q[2])&&Fish.range(q[0])[1]>18).map(q=>q[0]);if(big.length)for(let i=0;i<Math.min(100,cfg.n);i++)G_.push(play(W,h,{giant:Fish.bug(pick(big),20,{u:1.05,giant:true,gold:false})}));
      const m=k=>r.reduce((s,q)=>s+(+q[k]||0),0)/r.length,pc=(a,b)=>Math.round(a/Math.max(1,b)*100),q=(k,f)=>r.map(x=>x[k]).sort((a,b)=>a-b)[Math.floor(r.length*f)],bugs=r.reduce((s,x)=>s+x.n,0);
      res.push({water:id,hand:h,'nothing %':pc(r.filter(x=>!x.n).length,r.length),bugs:+m('n').toFixed(1),'10-90%':q('n',.1)+'-'+q('n',.9),big:+m('wary').toFixed(1),'mm all':+(r.reduce((s,x)=>s+x.H.reduce((a,b)=>a+b.mm,0),0)/Math.max(1,bugs)).toFixed(1),'biggest':+m('max').toFixed(0),'dive s':+(m('frames')/60).toFixed(1),'throw to card s':+((m('frames')+cfg.extra)/60).toFixed(1),'10-90 s':((q('frames',.1)+cfg.extra)/60).toFixed(1)+'-'+((q('frames',.9)+cfg.extra)/60).toFixed(1),'clean %':pc(r.reduce((s,x)=>s+x.clean,0),bugs),things:+m('things').toFixed(2),'lost %':pc(r.filter(x=>x.lost>0).length,r.length),'gold yank %':pc(r.filter(x=>x.yank==='gold').length,r.length),'giant %':G_.length?pc(G_.filter(x=>x.giant).length,G_.length):'-','giant s':G_.filter(x=>x.giant).length?+((G_.filter(x=>x.giant).reduce((s,x)=>s+x.frames,0)/G_.filter(x=>x.giant).length+cfg.extra)/60).toFixed(1):'-',stuck:r.concat(G_).filter(x=>x.stuck).length});}
    if(cfg.meet){res.length=0;for(const id of cfg.waters)for(const h of['normal','good']){const W=WATERS[id],kinds=W.bugs.filter(q=>cond(q[2])).map(q=>q[0]),N=[],late={};for(let i=0;i<30;i++){L.dives=0;L.got={};const got={};let k=0;while(k<200&&kinds.some(q=>!got[q])){for(const q of play(W,h).ids)got[q]=1,L.got[q]=L.got[q]||{n:1,best:1};k++;L.dives++;if(k===12)for(const q of kinds)if(!got[q])late[q]=(late[q]||0)+1;}N.push(k);}N.sort((a,b)=>a-b);res.push({water:id,hand:h,kinds:kinds.length,'dives to meet all (median)':N[15],'10%':N[3],'90%':N[27],'often missing after 12':Object.entries(late).sort((a,b)=>b[1]-a[1]).slice(0,4).map(e=>e.join(' ')).join(', ')});}}
    return res;},Object.assign(cfg,{meet:!!A.meet,extra:+(A.extra||118)}));
  if(A.json)console.log(JSON.stringify(out));else{const K=Object.keys(out[0]),W=K.map(k=>Math.max(k.length,...out.map(r=>String(r[k]).length)));for(const r of[Object.fromEntries(K.map(k=>[k,k])),...out])console.log(K.map((k,i)=>String(r[k]).padStart(W[i])).join('  '));}
  await b.close();})();}
