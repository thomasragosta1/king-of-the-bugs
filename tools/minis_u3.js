// How hard are the minigames of chapters 10 to 14 and after the story? Four players with fixed dice try each of them.
//   node tools/minis_u3.js [--only flight,sorting] [--n 60] [--seed 1] [--worse 1.5] [--why]     --worse: everybody that much later, further off and more forgetful
//     games:   flight  sorting  po_ride  swing  sneak
//     puzzles: dungball  door
//     moments: how long each one lasts, and what a finger can do in it
//
// WHO PLAYS     sees things late   aims wrong by   thinks again every   looks away
//   clumsy         25 frames          12 px            16 frames        2/3 s every 9 s or so
//   ordinary       15 frames           6 px            10 frames        1/2 s every 12 s or so
//   good            9 frames           3 px             6 frames        1/3 s every 20 s or so
//   hammer      presses A six times a second and nothing else (where A does nothing, past Squint, it just holds the way it has to go)
// They plan 22, 30 and 40 frames ahead, and misjudge a speed by 25, 12 and 5 percent.
// The first three read the state of the scene, but only what is on the screen, as it was `late` frames ago. They carry a moving thing on in their
// heads (a person does that), get its place wrong by the amount above (once per thing), and watch only the few things that are closest.
// Where a game asks which one and not where (sorting), nobody's thumb decides it. The slips of the mind are numbers I made up: see WRONG below.
//
// THE GOALS are at the end of each table: ok or WRONG, and any WRONG makes the exit code 1. They are what docs/ENGINE.md asks of a minigame, for these players.
//
// WHAT IS COUNTED     "first go"  won without a single "try again", whatever the game forgave in between
//                     "clean"     the same without anything the game forgave. No game here carries on by itself any more, so it is the first go again
//                     "goes"      how many goes until the first win, at most 6
//                     "seconds"   of one go
//                     "close"     what was left at the end of a win, and how far a lost go got
const {chromium}=require('playwright');const path=require('path');
const A={};process.argv.slice(2).forEach((a,i,l)=>{if(a.startsWith('--'))A[a.slice(2)]=l[i+1]&&!l[i+1].startsWith('--')?l[i+1]:true;});
const N=+A.n||60,SEED=+A.seed||1,only=A.only?String(A.only).split(','):null,want=k=>!only||only.includes(k);

function helpers(worse){
  const D={now:null};
  const die=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const PLAYERS={clumsy:{late:25,aim:12,think:16,eyes:2,plan:22,speed:.25,away:[540,40]},ordinary:{late:15,aim:6,think:10,eyes:3,plan:30,speed:.12,away:[720,30]},good:{late:9,aim:3,think:6,eyes:5,plan:40,speed:.05,away:[1200,20]},hammer:{hammer:true}};
  /** Slips of the mind when sorting: any parcel · one that ticks, once there is a bomb-proof chute, before the first BOOM that costs something and after it · the first three after the chutes
   *  changed places · a chute that moves while the parcel is standing there (less than half as often once it has happened to him); and the frames it takes to find the right chute */
  const WRONG={clumsy:{any:.05,tick:.6,tick2:.2,swap:.3,live:.6,find:[34,14]},ordinary:{any:.025,tick:.45,tick2:.08,swap:.2,live:.45,find:[22,9]},good:{any:.008,tick:.15,tick2:.02,swap:.06,live:.15,find:[14,5]}};
  for(const k of['clumsy','ordinary','good']){const P=PLAYERS[k],W=WRONG[k];P.late=Math.round(P.late*worse);P.aim*=worse;P.speed*=worse;for(const q of['any','tick','tick2','swap','live'])W[q]=Math.min(.75,W[q]*worse);W.find=W.find.map(x=>x*worse);}
  const held=(...ds)=>{for(const d of DIRN)if(ds.includes(d)){if(!Input.held(d))Input.press(d,'keys');}else if(Input.held(d))Input.release(d);};
  const step=(b)=>{if(b)Input.press(b,'keys');Main.step();if(b)Input.release(b);};
  /** A player's own dice, eyes and attention */
  class Head{
    constructor(name,seed){this.name=name;this.P=PLAYERS[name];this.r=die(seed*7919+name.length*13+3);this.past=[];this.err=new WeakMap();this.t=0;this.blind=0;this.next=this.P.away?this.gap():1e9;}
    gap(){return this.P.away[0]*(.5+this.r());}
    /** roughly normal, sd 1 */
    g(){return(this.r()+this.r()+this.r()+this.r()-2)*1.73;}
    /** How wrong this thing's place is, in game pixels of a 240×216 picture */
    off(o){let e=this.err.get(o);if(!e)this.err.set(o,e=[this.g()*this.P.aim/2,this.g()*this.P.aim/2,1+this.g()*this.P.speed]);return e;}
    see(v){this.past.push(v);if(this.past.length>this.P.late+1)this.past.shift();this.t++;if(this.blind>0)this.blind--;else if(--this.next<0){this.blind=this.P.away[1]*(.6+.8*this.r());this.next=this.gap();}return this.past[0];}
    get looks(){return this.blind<=0;}
    turn(){return this.t%this.P.think===0;}
  }
  const world=async()=>{await Test.start({map:'mosswick',x:20,y:20,party:[['pillbug',40],['stag',46]]});G.flags.humTold=1;Opts.timing=true;Input.mode='touch';};

  // ── flight ──
  const last=new WeakMap();
  const skyNow=s=>({me:[s.x,s.y,s.vx,s.vy],full:s.charge>=26,wall:s.wall?s.wall.y:null,
    th:s.things.filter(o=>o.y>-8&&o.x>-20).map(o=>{const q=last.get(o)||[o.x,o.y];const v=[o.x-q[0],o.y-q[1]];last.set(o,[o.x,o.y]);return{o,x:o.x,y:o.y,vx:v[0],vy:v[1],r:o.r,bear:o.k==='bear',crate:!!o.crate};}),
    du:s.thuds.filter(o=>!o.down).map(o=>({o,x:o.x,y:o.y,left:s.tells[0]/s.slow-o.t})),
    co:s.comets.map(o=>({o,x:o.x,y:o.y,ux:o.ux,uy:o.uy,left:s.tells[1]/s.slow-o.t,v:6.4*s.slow})),
    pi:s.picks.map(o=>({x:o.x,y:o.y}))});
  function fly(s,h){const now=skyNow(s),v=h.see(now);if(!h.looks||!h.turn())return null;const L=h.P.late,me=now.me,T=[];
    // what is coming, soonest first; only as many as this player can keep in mind
    // the row of crates is one thing to look at. While it is whole he waits under it; when there is a hole he wants to be in it
    const row=v.th.filter(q=>q.crate&&q.y<me[1]+30),wallY=row.length?row[0].y+row[0].vy*L:0,X5=row.map(q=>q.x);let gap=null;if(row.length&&row.length<5){let m=1e9;for(let x=30;x<=210;x+=6)if(X5.every(a=>Math.abs(a-x)>29)&&Math.abs(x-me[0])<m){m=Math.abs(x-me[0]);gap=x;}if(gap!==null)gap+=h.off(row[0].o)[0];}
    for(const q of v.th)if(!q.bear&&!q.crate){const[a,b,f]=h.off(q.o);const x=q.x+q.vx*L*f+a,y=q.y+q.vy*L*f+b;T.push({k:'t',x,y,vx:q.vx*f,vy:q.vy*f,r:q.r+9,when:Math.hypot(x-me[0],y-me[1])/3});}
    for(const q of v.du){const[a]=h.off(q.o);T.push({k:'d',x:q.x+a*.5,y:q.y,left:q.left-L,when:q.left-L});}
    for(const q of v.co){const[a,b]=h.off(q.o),fl=clamp(L-q.left,0,L)*q.v;   // one that glinted when he last looked may be on its way by now, and he knows that
      T.push({k:'c',x:q.x+a+q.ux*fl,y:q.y+b+q.uy*fl,ux:q.ux,uy:q.uy,left:Math.max(0,q.left-L),v:q.v,when:q.left-L});}
    const eye=T.sort((a,b)=>a.when-b.when).slice(0,h.P.eyes);
    // where it would like to be: under something to stamp, or on a stamp close by, or home
    const pick=v.pi.map(q=>[Math.hypot(q.x-me[0],q.y-me[1]),q]).filter(q=>q[0]<70).sort((a,b)=>a[0]-b[0])[0],aim=v.th.filter(q=>!q.bear&&!q.crate&&q.y<me[1]-36).sort((a,b)=>b.y-a.y)[0];
    const want=gap!==null?[gap,150]:pick?[pick[1].x,pick[1].y]:aim?[clamp(aim.x+h.off(aim.o)[0],20,220),150]:[120,150];
    let best=null,low=1e9;for(const[dx,dy]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])for(const n of dx||dy?[8,22]:[8]){let x=me[0],y=me[1],vx=me[2],vy=me[3],c=0;
      for(let i=1;i<=h.P.plan;i++){const on=i<=n;const k=dx&&dy?.8:1;vx+=((on?dx*3.1*k:0)-vx)*.24;vy+=((on?dy*2.7*k:0)-vy)*.24;x=clamp(x+vx,16,224);y=clamp(y+vy,44,166);
        for(const q of eye){if(q.k==='t'){const d=Math.hypot(q.x+q.vx*i-x,q.y+q.vy*i-y+2)-q.r;if(d<0)c+=26;else if(d<8)c+=1.5;}
          else if(q.k==='d'){if(i>=q.left-3&&i<=q.left+4&&Math.abs(x-q.x)<53&&Math.abs(y-q.y)<31)c+=40;}
          else{const t=i-q.left;if(t>=0){const d=Math.hypot(q.x+q.ux*q.v*t-x,q.y+q.uy*q.v*t-y);if(d<21)c+=40;}else{const px=x-q.x,py=y-q.y,al=px*q.ux+py*q.uy,d=Math.abs(px*q.uy-py*q.ux);if(al>0&&d<22)c+=1.4;}}}
        if(q0(v,x,y))c+=3;if(row.length){const wy=wallY+row[0].vy*i;if(Math.abs(wy-y+4)<28&&X5.some(a=>Math.abs(a-x)<28))c+=26;else if(y<wy+42)c+=1;}}
      // a stamp that lands later than we can plan for: get going now
      for(const q of eye)if(q.k==='d'&&q.left>h.P.plan&&Math.abs(x-q.x)<53&&Math.abs(y-q.y)<31)c+=14;
      c+=Math.hypot(x-want[0],(y-want[1])*.7)*.12+(dx||dy?.6:0);if(c<low){low=c;best=[dx,dy,n];}}
    return best;}
  const q0=(v,x,y)=>v.wall!==null&&y<v.wall+60;
  function flight(name,seed){Math.random=die(seed);const h=new Head(name,seed);Scenes.push('flight',{must:true});const s=Scenes.top;UI.fire='go';step();
    const out={goes:1,clean:true,t:[],hearts:0,far:[],why:{}};let from=0,t=0,move=null,left=0,wait=0,faint=0;const hurt=s.hurt;s.hurt=function(x,y,w){const o=hurt.call(this,x,y,w);if(o){const k=(this.phase+1)+' '+w+(w==='BONK!'?this.wall?' wall':this.things.some(q=>q.crate&&Math.abs(q.y-y)<40)?' crate':'':'');out.why[k]=(out.why[k]||0)+1;}return o;};
    for(;t<60*900;t++){
      if(s.mode==='tally'||s.mode==='outro'){out.t.push(t-from);out.hearts=s.hearts;out.won=true;out.score=s.score;out.touched=s.touched;break;}
      if(s.mode==='swoon'&&!faint){faint=1;out.clean=false;}if(s.mode==='play')faint=0;
      if(s.mode==='over'){held();if(s.mt===1){out.t.push(t-from);out.far.push(s.progress());}if(s.mt>31){if(out.goes>=6)break;out.goes++;from=t;UI.fire='again';}step();continue;}
      if(name==='hammer'){step(t%10===0?'a':null);continue;}
      let b=null;if(s.mode==='play'&&!s.wait&&!s.ready){const m=fly(s,h);if(m){move=m;left=m[2];}if(!h.looks)left=0;
        if(move&&left-->0)held(move[0]>0?'right':move[0]<0?'left':'',move[1]>0?'down':move[1]<0?'up':'');else held();
        if(h.past[0]&&h.past[0].full&&h.looks){if(++wait>20+h.P.late*2){b='a';wait=0;}}else wait=0;}else held();
      step(b);}
    held();if(Scenes.top===s)s.finish(true);while(Scenes.top&&Scenes.top.name==='flight')Scenes.pop();return out;}

  // ── forty floors ──
  function ride(name,seed){Math.random=die(seed);const h=new Head(name,seed);Scenes.push('po_ride',{});const s=Scenes.top;UI.fire='go';step();const out={goes:1,clean:true,t:[],hearts:0,far:[],why:{}};let from=0,t=0,to=0,had=s.hearts;
    for(;t<60*600;t++){if(s.hearts<had){const o=s.items.filter(o=>o.k==='thing'&&o.hit===1)[0]||s.items.filter(o=>o.k==='thing'&&o.hit).pop()||{},w=o.roll?'rolling':Math.abs(o.u)>15?'one of two':'one';out.why[w]=(out.why[w]||0)+1;}had=s.hearts;
      if(s.mode==='tally'||s.mode==='outro'){out.t.push(t-from);out.hearts=s.hearts;out.won=true;out.score=s.score;break;}
      if(s.mode==='swoon')out.clean=false;
      if(s.mode==='over'){held();if(s.mt===1){out.t.push(t-from);out.far.push(s.progress());}if(s.mt>31){if(out.goes>=6)break;out.goes++;from=t;UI.fire='again';}step();continue;}
      if(name==='hammer'){step(t%10===0?'a':null);continue;}
      if(s.mode!=='play'||s.wait){held();step();continue;}
      const v=h.see({z:s.z,it:s.items.filter(o=>!o.hit&&o.z>s.z-6&&o.z<s.z+150).map(o=>{const c=s.clk,u=s.ou(o);s.clk=c-1;const w=u-s.ou(o);s.clk=c;return{o,k:o.k,z:o.z,u,w};})});
      if(h.looks&&h.turn()){const bad=v.it.filter(q=>q.k==='thing').sort((a,b)=>a.z-b.z),z0=bad[0]&&bad[0].z,row=bad.filter(q=>q.z===z0),so=v.it.filter(q=>q.k==='sock'&&q.z>s.z).sort((a,b)=>a.z-b.z)[0];
        const near=row.length&&z0-s.z<110;if(near){const lead={clumsy:.3,ordinary:.7,good:1}[name],T=Math.max(0,z0-s.z)/3.6;   // one that rolls: how far it will have got by then, as well as he can tell
          const u=row.map(q=>clamp(q.u+q.w*(T+h.P.late)*lead,-15,15)*(q.w?1:0)+(q.w?0:q.u)+h.off(q.o)[0]);let best=0,top=-1e9;for(let c=-18;c<=18;c+=2){const d=Math.min(...u.map(x=>Math.abs(x-c))),k=Math.min(d,18)*3-(so?Math.abs(so.u-c)*.3:0)-Math.abs(c-s.u)*.2;if(k>top){top=k;best=c;}}to=best;}
        else to=so?so.u+h.off(so.o)[0]:0;}
      if(h.looks){const d=to-s.u;held(d>3?'right':d<-3?'left':'');}else held();
      step();}
    held();if(Scenes.top===s)s.finish(true);while(Scenes.top&&Scenes.top.name==='po_ride')Scenes.pop();return out;}

  // ── the sorting floor ──
  function sort(name,seed){Math.random=die(seed);const h=new Head(name,seed),W=WRONG[name];Scenes.push('sorting',{must:true});const s=Scenes.top;Main.draw();UI.fire='go';Main.draw();
    const out={goes:1,clean:true,t:[],hearts:0,far:[]};out.why={};let from=0,t=0,cur=null,when=0,ans=null,booms=0,fresh=0,was='',swapped=null,note='';let now='',bitten=0;const notes=new Map(),S0=Object.getPrototypeOf(s.go),fail=S0.fail,landed=S0.landed;S0.landed=function(p){now=notes.get(p);if(p.live&&!p.ok)bitten=1;return landed.call(this,p);};S0.fail=function(d,w){const k=w==='TOO SLOW'?w:now||w;out.why[k]=(out.why[k]||0)+1;if(w==='BOOM.')booms++;return fail.call(this,d,w);};
    for(;t<60*900;t++){const g=s.go;
      if(s.st==='done'){if(s.n<=1){out.t.push(t-from);if(s.r.win){out.won=true;out.hearts=g.life-g.bad;out.score=s.r.score;out.bad=g.bad;break;}out.clean=false;out.far.push(g.sorted/g.count);}if(s.n>42){if(out.goes>=6)break;out.goes++;from=t;Main.draw();UI.fire='one';Main.draw();cur=null;was='';fresh=0;swapped=null;}step();continue;}
      if(name==='hammer'){step(t%10===0?'a':null);continue;}
      if(g.fin&&!g.over){step(g.fin.st==='wait'&&g.fin.n%50===49?'down':null);continue;}
      const c=g.cur,at=JSON.stringify(g.at);if(at!==was){const o=was?JSON.parse(was):{};if(was&&Object.keys(g.at).length===Object.keys(o).length){fresh=3;swapped=DIRN.filter(d=>o[d]!==g.at[d]);
          if(c&&c.live){fresh=2;if(h.r()<W.live*(bitten?.4:1))note='moved under his thumb';else{note='slip';ans=g.answer(c);when=c.n+h.P.late+Math.max(10,W.find[0]*1.4+h.g()*W.find[1]);}}}was=at;}
      if(c&&c!==cur){cur=c;const right=g.answer(c),open=Object.keys(g.at),by=Object.keys(g.at).find(d=>g.at[d]===c.k);let p=W.any;ans=right;
        note='slip';if(c.tick&&!g.at.up){}else if(c.tick&&h.r()<(booms?W.tick2:W.tick)){ans=by;note='ticked';}else if(!c.tick&&fresh>0&&swapped.includes(by)&&h.r()<W.swap){ans=swapped.find(d=>d!==by);note='old chute';}else if(h.r()<p)ans=open[Math.floor(h.r()*open.length)];
        if(fresh>0)fresh--;when=h.P.late+Math.max(6,W.find[0]+h.g()*W.find[1])*(fresh>0?1.4:1)+(h.r()*100<8?h.P.away[1]:0);}
      let b=null;if(c&&c.n>=when&&c.n>=5&&!g.over){b=ans;when=1e9;}
      if(c)notes.set(c,note);step(b);if(t%240===0)Main.draw();}
    held();S0.fail=fail;S0.landed=landed;if(Scenes.top===s)s.finish({win:true,score:0,max:1,lines:[],stars:0});while(Scenes.top&&Scenes.top.name==='sorting')Scenes.pop();return out;}

  // ── the slow swing ── a go is one jump; won means 25 ducks, the prize
  function swing(name,seed){Math.random=die(seed);const h=new Head(name,seed);setFlag('fund_swung');G.flags.fund_best=0;Scenes.push('fund_swing',{});const s=Scenes.top,out={goes:0,clean:true,t:[],d:[],far:[]};let from=0,t=0,plan=null,tired=0,let_=0;
    for(;t<60*400;t++){
      if(s.st==='land'){if(s.lt===1){out.goes++;out.t.push(t-from);out.d.push(s.d);if(s.d>=25){out.won=true;break;}out.clean=false;if(out.goes>=6)break;}if(s.lt>34){s.reset();from=t;plan=null;let_=0;}else{step();}continue;}
      if(name==='hammer'){step(s.st==='go'&&t%10===0?'a':null);if(t>60*120)break;continue;}
      let b=null;if(s.st==='go'){ // a beat you can feel: everybody presses near the bottom, some worse than others. Twelve pushes or so, then off
        const half=Math.PI/.052,k=Math.floor((s.ph+Math.PI/2)/Math.PI);if(plan!==k){plan=k;h.at=k*Math.PI+h.g()*h.P.late*.42*.052;h.push=k>0;h.n=(h.n||0);if(k===1)h.lim=9+Math.floor(h.r()*8);}
        if(h.push&&s.ph>=h.at){h.push=false;b='a';}
        if(!let_&&k>=h.lim&&k%2===0){let_=k*Math.PI+.75+h.g()*h.P.late*.6*.052;}if(let_&&s.ph>=let_){b='b';let_=0;h.lim=99;}}
      step(b);}
    out.far=out.d.map(d=>d/25);while(Scenes.top&&Scenes.top.name==='fund_swing')Scenes.pop();return out;}

  // ── past Squint ── (the map itself: the belt lane on the sorting floor)
  async function sneak(name,seed){Math.random=die(seed);const h=new Head(name,seed);await Test.start({map:'sorting',x:3,y:28,dir:'right',party:[['pillbug',40],['stag',46]],quest:'c12_belt',flags:{chapter:12,c12_lane:1,c12_form:1}});
    // the spots beside the piles that a person would make for, one after the other, and then the gap in the wall
    const out={goes:1,clean:true,t:[],far:[],why:{}},p=World.player,stops=[[9,28],[18,27],[25,27],[32,28],[38,26]],SAFE={clumsy:.35,ordinary:.6,good:.95}[name];let t=0,n0=0,k=0,rest=0,stay=true,knows=false,was='',lampAt=0,off=0,moved='';
    for(;t<60*200;t++){const e=World.ent('ch12_squint');if(p.x>=37||G.quest!=='c12_belt'){out.won=true;break;}
      const n=G.flags.c12_strike||0;if(n>n0){n0=n;out.goes++;out.clean=false;out.far.push((p.x-3)/34);const w=p.moving||moved?t-lampAt>30?'moved again too early':off&&lampAt-off<45?'the second look':'too slow to stop':'a second time in the open';out.why[w]=(out.why[w]||0)+1;}
      if(Script.running||Dialog.active){held();if(Dialog.active&&t%20===0)Input.press('a','keys');await Test.run(1,false);Input.release('a');k=0;while(k<4&&stops[k][0]<=p.x)k++;stay=true;h.go=false;h.wait=0;h.saw=false;h.past=[];continue;}
      const lamp=!!e&&e.dir==='down';if(lamp&&was!=='down')lampAt=t;if(!lamp&&was==='down')off=t;was=e?e.dir:'';moved=p.moving;
      if(name==='hammer'){held('right');await Test.run(1,false);continue;}
      // walks while his back is turned; stops for the "?" or, at the latest, for the lamp. Beside a pile he may wait until Squint has looked. Whoever has met the second look waits for his first step, most of the time
      const v=h.see({look:lamp,q:!!(e&&e.emote&&e.emote.k==='?'),sneeze:!!(e&&e.emote&&e.emote.k==='sweat'),walks:!!e&&(e.dir==='left'||e.dir==='right'),none:!e});
      if(p.x===stops[k][0]&&p.y===stops[k][1]&&k<4){k++;stay=h.r()<SAFE;}
      if(h.looks){if(v.q){h.wait=70;h.saw=false;}if(v.look)h.saw=true;if(h.wait>0)h.wait--;if(v.sneeze)h.wait=0;
        if(h.saw&&!v.look){if(h.off===undefined)h.off=t;if(!(knows&&h.r2)||p.x<17||v.walks||t-h.off>60){h.wait=0;h.saw=false;h.off=undefined;stay=false;h.r2=h.r()<SAFE;}}else h.off=undefined;
        if(v.none){stay=false;h.wait=0;h.saw=false;}h.go=!v.look&&!h.saw&&!(h.wait>0)&&!stay;}
      if(lamp&&off&&lampAt-off<45)knows=true;
      let d='';if(h.go&&!p.moving){const g=stops[k],pa=World.findPath(p.x,p.y,(x,y)=>x===g[0]&&y===g[1]);d=pa&&pa[0]||'right';h.d=d;}else if(h.go)d=h.d||'';held(d);await Test.run(1,false);}
    held();out.t.push(t);return out;}

  // ── the rolling exam ── no thumb in it: how far is it, how often does it go wrong, does pushing about do it?
  function dung(seed,n){const R=Rolling,out=[];R.ROOMS.forEach((room,i)=>{const L=R.parse(room.rows),key=p=>p.x+p.y*16+'|'+p.b.map(b=>b?b[0]+b[1]*16:-1).sort().join()+'|'+p.full.join();
      const seen=new Map(),q=[R.start(L)];seen.set(key(q[0]),0);const to=[],pushes=[];for(let a=0;a<q.length&&a<60000;a++){to[a]=[];if(R.won(L,q[a]))continue;for(const d of DIRN){const r=R.move(L,q[a],d);if(!r)continue;const k=key(r.s);if(!seen.has(k)){seen.set(k,q.length);q.push(r.s);}to[a].push([seen.get(k),r.ball>=0,d]);}}
      const back=q.map(()=>[]);to.forEach((l,a)=>l.forEach(([b])=>back[b].push(a)));const ok=new Uint8Array(q.length),st=[];q.forEach((p,a)=>{if(R.won(L,p)){ok[a]=1;st.push(a);}});while(st.length)for(const a of back[st.pop()])if(!ok[a]){ok[a]=1;st.push(a);}
      let push=0,dead=0;to.forEach((l,a)=>{if(ok[a])for(const[b,p]of l)if(p){push++;if(!ok[b])dead++;}});
      const sol=R.solve(L,R.start(L));let s=R.start(L),sp=0,dirs=0,ld='';for(const d of sol){const r=R.move(L,s,d);if(r.ball>=0){sp++;if(ld!==d)dirs++;ld=d;}else ld='';s=r.s;}
      // somebody pressing about: any direction that does something, one every 20 frames; stuck, and it is Undo until it isn't (the game says so), at most 5 minutes
      const r=die(seed+i),tr=[];for(let k=0;k<n;k++){let a=0,m=0;const past=[];while(m<900&&!R.won(L,q[a])){m++;if(!ok[a]&&past.length){a=past.pop();continue;}const l=to[a];if(!l.length)break;past.push(a);a=l[Math.floor(r()*l.length)][0];}tr.push(R.won(L,q[a])?m:null);}
      // somebody who always pushes a ball nearer to a free hole if there is a way to, and otherwise any. 60 pushes. `told`: knows at once when a ball is lost, and takes three pushes back;
      // otherwise it takes five more pushes, or nothing left to push, to see that, and then it is six back
      const far=p=>p.b.reduce((n,b)=>n+(b?Math.min(...L.holes.filter((_,i)=>!p.full.includes(i)).map(o=>Math.abs(o[0]-b[0])+Math.abs(o[1]-b[1]))):0),0);
      const reach=new Map(),opts=a=>{let o=reach.get(a);if(o)return o;o=[];const v=new Set([a]),l=[a];for(let i=0;i<l.length;i++)for(const[b,p]of to[l[i]])if(p)o.push(b);else if(!v.has(b)){v.add(b);l.push(b);}reach.set(a,o);return o;};
      const straight=told=>{let w=0;for(let k=0;k<n;k++){let a=0,lost=0;const past=[];for(let m=0;m<60&&!R.won(L,q[a]);m++){const o=opts(a);lost=ok[a]?0:lost+1;if(told?!ok[a]:lost>5||!o.length){if(!past.length)break;for(let u=0;u<(told?3:6)&&past.length;u++)a=past.pop();lost=0;continue;}const d=far(q[a]),nearer=o.filter(b=>far(q[b])<d);const l=nearer.length&&r()<.8?nearer:o;past.push(a);a=l[Math.floor(r()*l.length)];}if(R.won(L,q[a]))w++;}return w/n;};
      const w=tr.filter(x=>x!==null).sort((a,b)=>a-b);out.push({room:room.name,steps:sol.length,par:room.par,pushes:sp,turns:dirs,places:q.length,dead:dead/push,straight:straight(true),blind:straight(false),random:w.length/n,secs:w.length?w[w.length>>1]/3:null});});return out;}

  // ── the door that wants its tune ── on the map, with a finger on the mushrooms. It sings three notes, then five, and wants them back from the last one to the first
  //   miss: how often a note is remembered wrong · see: how often a slip (or the first one that stays lit) makes him think of turning the tune round · again: how often he goes back and listens after a slip · slow, huh: frames before every touch, and to think about a slip
  const EARS={clumsy:{miss:.18,see:.2,again:.5,slow:60,huh:90},ordinary:{miss:.09,see:.35,again:.5,slow:35,huh:60},good:{miss:.03,see:.6,again:.6,slow:20,huh:40},random:{random:true,slow:10}};
  async function door(who,seed){const r=die(seed*31+7),E=EARS[who];await Test.start({map:'underroot',x:22,y:60,dir:'down',party:[['pillbug',48],['stag',50]],flags:{chapter:11,c11_in:1,c11_first:1,c11_e_pip:1,c11_e_duo:1,c11_e_rey:1},quest:'c11_door'});Test.fast=false;World.rollEncounter=()=>{};Audio2.play=()=>{};
    let t=0,wrong=0,press=0,helped=0,turned=false,mem=null,no=new Set();const cap=60*400,ob=id=>World.objs.find(o=>o.o&&o.o.id===id);
    const tick=()=>{if(Dialog.active&&t%30===0)Input.press('a','keys');Main.step();Input.release('a');t++;},rest=n=>{for(let i=0;i<n;i++)tick();};
    const go=async id=>{const o=ob(id);if(!o)return;const sang=CH11.sing;World.tapTo({x:o.x+(id==='knot'?2:0),y:o.y});let k=0;while((World.path||World.player.moving)&&k++<400)tick();rest(4);let g=0;while(Script.running&&g++<900){tick();if(t%4===0)await 0;}await 0;};
    const listen=async()=>{await go('knot');let g=0;while(CH11.sing&&g++<300)tick();const n=CH11.LEN[CH11.round()];mem=[];for(let i=0;i<n;i++)mem.push(r()<E.miss*(i>2?1.6:1)?Math.floor(r()*5):i);};
    if(E.random)await go('knot');else await listen();
    while(!flag('c11_open')&&t<cap){rest(E.slow);const round=CH11.round(),got=CH11.got,len=CH11.LEN[round],open=[0,1,2,3,4].filter(n=>!CH11.back(n));let n;
      if(E.random)n=open[Math.floor(r()*open.length)];
      else{n=mem[turned?len-1-got:got];const no0=[...no].filter(k=>k.startsWith(got+':')).map(k=>+k.slice(2));if(n===undefined||!open.includes(n)||no0.includes(n)){const l=open.filter(x=>!no0.includes(x));n=l[Math.floor(r()*l.length)];}}
      const oops=CH11.oops;await go('sing'+n);press++;
      if(CH11.round()!==round){no.clear();if(oops===7&&CH11.got===0&&CH11.oops===0&&got!==len-1)helped++;if(!E.random){let g=0;while(CH11.sing&&g++<400)tick();mem=[];for(let i=0;i<5;i++)mem.push(r()<E.miss*(i>2?1.6:1)?Math.floor(r()*5):i);}continue;}
      if(flag('c11_open')){if(oops===7&&got!==len-1)helped++;break;}
      if(CH11.got<=got){wrong++;no.add(got+':'+n);if(!E.random){rest(E.huh);if(!turned&&r()<E.see)turned=true;if(r()<E.again)await listen();}}else if(!turned&&!E.random&&r()<E.see*1.5)turned=true;}
    return{won:!!flag('c11_open'),secs:t/60,wrong,press,helped};}

  // ── the ones that are only there ──
  const MOMENT={ch10_ride:{open:'script',note:'the script drives it'},ch10_post:{},ch10_eight:{},ch11_crown:{press:[[330,'a'],[700,'a']]},ch11_star:{open:'script'},ch11_hands:{open:'script'},ch11_gut:{open:'script'},ch12_tube:{},fund_ride:{},fund_boat:{boat:true}};
  async function moment(k){const m=MOMENT[k];await world();if(k==='ch11_crown')Object.assign(G.flags,{c11_nightin:1,c11_jarset:1});Test.fast=false;Scenes.push(k,{});const s=Scenes.top;let t=0;const cut=60*90;if(m.boat){s.how=false;}
    for(;t<cut&&Scenes.top===s;t++){let b=null;if(m.press)for(const[at,x]of m.press)if(t===at)b=x;if(m.boat){const o=s.items.slice().sort((a,c)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(c.x-s.x,c.y-s.y))[0];Input.hold=o?{x:o.x,y:o.y}:null;}step(b);if(m.open==='script'&&t>300)break;}
    Input.hold=null;const free=Scenes.top!==s;while(Scenes.top&&Scenes.top.name===k)Scenes.pop();
    let hop=null;if(free&&!m.boat){await world();if(k==='ch11_crown')Object.assign(G.flags,{c11_nightin:1,c11_jarset:1});Scenes.push(k,{});const z=Scenes.top;let u=0;for(;u<cut&&Scenes.top===z;u++)step(u%10===0?'a':null);hop=u;while(Scenes.top&&Scenes.top.name===k)Scenes.pop();}
    return{k,secs:free?t/60:null,hammered:hop===null?null:hop/60};}

  window.M={world,flight,ride,sort,swing,sneak,dung,door,moment,moments:Object.keys(MOMENT),wrong:WRONG};
}

(async()=>{
  const goals=[],goal=(ok,text)=>goals.push([ok,text]);const checks=()=>{for(const[ok,t]of goals.splice(0)){if(!ok)wrong++;console.log((ok?'    ok     ':'    WRONG  ')+t);}};let wrong=0;
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:480,height:640}});let bad=0;p.on('pageerror',e=>{bad++;console.log('PAGEERROR',e.message);});
  await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?test&touch');await p.waitForFunction(()=>window.Test&&Test.manual);await p.evaluate(helpers,+A.worse||1);await p.evaluate(()=>M.world());
  const pct=x=>(Math.round(100*x)+'%').padStart(5),avg=l=>l.length?l.reduce((a,c)=>a+c,0)/l.length:NaN,med=l=>{const s=l.slice().sort((a,c)=>a-c);return s.length?s[s.length>>1]:NaN;},f1=x=>isNaN(x)?'  -':x.toFixed(1);
  // want: {clumsy:[from,to,by the 5th], ordinary:[from,to,by the 3rd], good:[from]} in percent, for the first go; hammer: how often it may win at all, by the 5th go
  async function game(k,fn,head,left,wants){if(!want(k))return;console.log('\n'+head);console.log('             first go   clean   by the 3rd   by the 5th   goes    seconds a go   left over   a lost go got to');
    for(const who of['clumsy','ordinary','good','hammer']){const R=[],n=who==='hammer'?Math.min(N,10):N;for(let i=0;i<n;i+=5)R.push(...await p.evaluate(async([fn,who,from,to])=>{const o=[];for(let i=from;i<to;i++)o.push(await M[fn](who,i));return o;},[fn,who,SEED*1000+i,SEED*1000+Math.min(n,i+5)]));
      const by=g=>R.filter(r=>r.won&&r.goes<=g).length/n,won=R.filter(r=>r.won);
      console.log('  '+who.padEnd(10)+pct(by(1)).padStart(9)+pct(R.filter(r=>r.won&&r.clean).length/n).padStart(8)+pct(by(3)).padStart(13)+pct(by(5)).padStart(13)+f1(won.length?avg(won.map(r=>r.goes)):NaN).padStart(7)+f1(avg(R.flatMap(r=>r.t))/60).padStart(16)+('  '+left(R,won)).padStart(12)+(R.some(r=>r.far.length)?pct(avg(R.flatMap(r=>r.far))):'  -').padStart(15));
      if(A.why&&R[0].why){const w={};for(const r of R)for(const k in r.why)w[k]=(w[k]||0)+r.why[k];console.log('      hit by, a player: '+Object.entries(w).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/R.length).toFixed(1)).join(' · ')+(R.some(r=>r.score)?'   score '+[.1,.5,.9].map(q=>R.filter(r=>r.score).map(r=>r.score).sort((a,b)=>a-b)).map((l,i)=>l[Math.floor(l.length*[.1,.5,.9][i])]).join(' '):''));}
      const W=wants&&wants[who],one=Math.round(100*by(1));if(!wants)continue;if(who==='hammer'){if(W!==undefined)goal(by(5)<=(W||0)/100,'hammering A never wins ('+Math.round(100*by(5))+'%)');}else if(W){goal(one>=W[0]&&one<=(W[1]||100),`${who}: ${W[0]} to ${W[1]||100}% first go (${one}%)`);if(W[2]){const g=who==='clumsy'?5:3;goal(100*by(g)>=W[2],`${who}: ${W[2]}% by go ${g} (${Math.round(100*by(g))}%)`);}}}checks();}
  const hearts=(R,w)=>f1(avg(w.map(r=>r.hearts)))+' hearts';
  await game('flight','flight','TO THE MOON (flight, chapter 12, on the road)',hearts,{clumsy:[5,40,80],ordinary:[40,75,95],good:[88],hammer:0});
  await game('sorting','sort','THE SORTING FLOOR (sorting, chapter 12, on the road)',(R,w)=>f1(avg(w.map(r=>r.hearts)))+' lives',{clumsy:[5,40,60],ordinary:[35,70,90],good:[90],hammer:0});
  await game('sneak','sneak','PAST SQUINT (the lane on the map sorting, chapter 12, on the road). A go ends when he sees you; the fifth time he goes for a nap',()=>'-',{clumsy:[10,40,70],ordinary:[40,75,90],good:[88],hammer:0});
  await game('po_ride','ride','FORTY FLOORS (po_ride, after the story, a ride for fun: twenty seconds, and whoever gets stuck goes on a little further up)',hearts,{clumsy:[0,100,90],ordinary:[80,100,95],good:[90]});
  await game('swing','swing','THE SLOW SWING (fund_swing, for fun). Won is 25 ducks, the prize',(R)=>f1(med(R.flatMap(r=>r.d||[])))+' ducks',{clumsy:[10,40,50],ordinary:[50,80,85],good:[65],hammer:0});
  if(want('dungball')){console.log('\nTHE ROLLING EXAM (dungball, chapter 10, on the road)');console.log('  room                shortest way   pushes   turns   places   pushes that lose   straight for the hole (60 pushes)   and nobody says it is lost   pressing about (5 min)   half of those by');
    const D=await p.evaluate(([s,n])=>M.dung(s,n),[SEED,Math.max(60,N)]);for(const r of D)console.log('  '+r.room.padEnd(20)+(r.steps+(r.steps===r.par?'':' (par '+r.par+')')).padStart(12)+String(r.pushes).padStart(9)+String(r.turns).padStart(8)+String(r.places).padStart(9)+pct(r.dead).padStart(19)+pct(r.straight).padStart(37)+pct(r.blind).padStart(30)+pct(r.random).padStart(25)+(r.secs===null?'-':Math.round(r.secs)+' s').padStart(19));
    goal(D.every(r=>r.steps===r.par),'par is the shortest way');goal(D[0].straight>.9,'the first room lets everybody in');goal(D.slice(1).every(r=>r.straight<=.25),'straight for the hole gets at most 1 in 4 through rooms 2 to 5');goal(D.slice(1).every(r=>r.steps>=12&&r.steps<=30),'12 to 30 steps');checks();}
  if(want('door')){console.log('\nTHE DOOR THAT WANTS ITS TUNE (chapter 11, on the road): three notes, then five, given back from the last one to the first');console.log('             gets through   presses   wrong ones   seconds   the mushrooms did it for them');const out={};
    for(const[who,say]of[['clumsy','forgets one in five'],['ordinary','forgets one in eleven'],['good','forgets one in thirty'],['random','presses about, never listens']]){const R=[],n=Math.min(N,30);for(let i=0;i<n;i+=6)R.push(...await p.evaluate(async([w,n,s,i])=>{const o=[];for(let k=0;k<n;k++)o.push(await M.door(w,s*1000+i+k));return o;},[who,Math.min(6,n-i),SEED,i]));out[who]=R;console.log('  '+who.padEnd(10)+pct(avg(R.map(r=>+r.won))).padStart(12)+f1(med(R.map(r=>r.press))).padStart(11)+f1(avg(R.map(r=>r.wrong))).padStart(12)+f1(med(R.map(r=>r.secs))).padStart(11)+pct(avg(R.map(r=>+!!r.helped))).padStart(17)+'      '+say);}
    const o=out.ordinary,w=avg(o.map(r=>r.wrong));goal(w>=2.5&&w<=8,'2.5 to 8 slips for somebody ordinary');goal(med(o.map(r=>r.secs))>=30&&med(o.map(r=>r.secs))<=100,'30 to 100 seconds');goal(avg(out.random.map(r=>+!!r.helped))>.5,'pressing about does not solve it, the mushrooms do');goal(Object.values(out).every(R=>R.every(r=>r.won)),'everybody is let in in the end');checks();}
  if(want('moments')){console.log('\nMOMENTS: seconds they last on their own (the crown with two presses, the boat steered straight), and with somebody hammering A');
    for(const k of await p.evaluate(()=>M.moments)){const r=await p.evaluate(k=>M.moment(k),k);console.log('  '+k.padEnd(14)+(r.secs===null?'as long as the script holds it':r.secs.toFixed(1)+' s'+(r.hammered===null?'':'   hammered '+r.hammered.toFixed(1)+' s')));}}
  await b.close();if(wrong)console.log('\n'+wrong+' goals missed');process.exit(bad||wrong?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
