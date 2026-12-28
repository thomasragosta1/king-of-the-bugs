// tools/beam.js — plays the beam game on the spaceship (ch06_crane in js/chapters/ch06.js), hundreds of nights, with the real code and no browser.
//   node tools/beam.js [--nights 200] [--seed 7] [--one good]     about a minute, more when the machine is busy. Prints what each player does and every goal with ok / WRONG; exit code 1 if one is missed
//   1st: the first night, which is always the same field. new: holds the light on until he takes his camera out, and lets go 12 to 27 frames later. lets go: puts the light out in time, but has no plan. hopes: holds the button over a parcel and hopes.
//   Everybody else plays dealt nights (--n 1). clumsy, normal, good: see 25, 15, 9 frames late and aim 12, 6, 3 pixels off. They know the plan: how long he needs to get here, that he can be sent away, that he stops for a cow.
//   plain: normal hands, but only looks how near he is and never sends him away. careful: drops nothing. hammer: twenty rhythms, standing and flying. no speed: "Timing hits" off, 90 frames late.
//   Each plays with the pad (left, right, the button) and with one finger on the picture, through Input, like a real thumb. The dice are the same every time; --seed throws them anew.
//   --who normal,good: only them, and no goals. --one normal --i 3 --n 1 prints one night of that player, line by line (--n 0: the first one). --set CAM=20,KICK=2 tries other numbers (BEAM in the chapter).
//   The page around it (newspaper, buttons, real fingers) is looked at in a browser: node tools/beam.js --page [--shots dir]
const vm=require('vm'),fs=require('fs'),path=require('path'),A={};process.argv.slice(2).forEach((a,i,l)=>{if(a.startsWith('--'))A[a.slice(2)]=l[i+1]&&!l[i+1].startsWith('-')?l[i+1]:true;});
const file=f=>path.join(__dirname,'../js',f+'.js');

/** The chapter without the rest of the game: util, Input and the scene are real, everything else is a thing that says yes to everything */
function load(){
  const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='then'?undefined:any,apply:()=>any,construct:()=>any,set:()=>true,has:()=>true});
  const real={console,Test:{fast:false},Opts:{timing:true,haptics:false,run:'walk'},Dialog:{active:null},GW:480,GH:432,VW:240,VH:216,App:{on:false},navigator:{},SCENE:null,Sfx(){},Music(){},flag:()=>true,FLAGS:{},document:{addEventListener(){},activeElement:null}};
  real.Scenes={register(n,d){if(n==='ch06_crane')real.SCENE=d;},pop(r){real.RESULT=r;},push(){}};real.window=new Proxy(real,{get:(t,k)=>k==='addEventListener'?()=>{}:k in t?t[k]:any});
  const box=new Proxy(real,{has:(t,k)=>typeof k==='string'&&!(k in globalThis&&!(k in t)&&/^[A-Z]/.test(k)&&!/^(Event|Text|Notification|Touch)$/.test(k)),get:(t,k)=>k in t?t[k]:k in globalThis&&k!=='navigator'?globalThis[k]:any});
  const ctx=vm.createContext(box);for(const f of['core/util','core/input'])vm.runInContext(fs.readFileSync(file(f),'utf8').replace(/^const (Input|clamp|lerp|rnd|pick|chance|rint|hash2|seeded)=/gm,'var $1=').replace(/^'use strict';/,''),ctx,{filename:f});
  try{vm.runInContext(fs.readFileSync(file('chapters/ch06'),'utf8'),ctx,{filename:'ch06'});}catch(e){if(!real.SCENE)throw e;}
  return real;}

// ── the hands ──
const seeded=s=>{let a=s|0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
const HANDS={
  /** The pad: to = where the ship should be */
  keys:(I,w,B,to,on)=>{const set=(b,v)=>{if(v&&!I.held(b))I.press(b,'touch');else if(!v&&I.held(b))I.release(b);};let ax=0;if(to!==null){const d=to-(w.x+w.v/(1-B.DRAG)*.95);ax=Math.abs(d)<2.5?0:Math.sign(d);}set('left',ax<0);set('right',ax>0);set('a',on);},
  /** One finger on the picture, and nothing else. To let go it has to come up, and when it comes down again the ship needs a moment */
  taps:(I,w,B,to,on)=>{I.mode='touch';if(to===null&&!on){I.hold=null;return;}I.hold={x:Math.round((to===null?w.x:to)*2),y:250};}};

// ── the players ──
/** The ship can't go all the way to the edge */
const reach=x=>Math.max(17,Math.min(219,x));
const WHO={clumsy:{late:25,off:12,margin:2,greed:0,slip:.2,lean:0,ease:.8},normal:{late:15,off:6,margin:-1,greed:0,slip:.1,lean:.3,ease:.7},good:{late:9,off:3,margin:-4,greed:3,slip:.03,lean:.8,ease:.55},plain:{late:15,off:6,margin:-1,greed:0,slip:.3,lean:.3,ease:.7,plain:true},careful:{late:9,off:3,margin:-4,greed:3,slip:0,half:0,care:1,lean:.8,ease:.55}};
/** The cow is standing on it */
const hides=(w,B)=>o=>o.k!=='cow'&&o.z<4&&w.things.some(q=>q.k==='cow'&&q!==w.held&&q.z<4&&Math.abs(q.x-o.x)<B.COWR);
/** Somebody who knows how it works. Every frame: [where to fly or null, button down?] */
function brain(P,w,B,r){const hist=[],R=P.late,E=P.off,u=()=>r()*2-1,care=P.care||.95,SEE=B.LAMP+B.GRAB,T_=k=>w.things.find(o=>o.k===k),hid=hides(w,B);
  let mode='think',T=null,D=null,aim=0,press=false,wait=0,miss=0,nerve=0,side=1,pause=0,late=R;const aimAt=x=>reach(x+u()*E*Math.pow(.6,miss)),judge=()=>{nerve=u()*E*.8;late=Math.round(R*(1+u()*.35));},there=a=>Math.abs(w.x-a)<3.5&&Math.abs(w.v)<.35;
  return()=>{const m=w.man,got=w.ev.includes('got');hist.push({fx:m.x,fs:m.s,ft:m.t,held:w.held,x:w.x,hang:w.held||w.had,hx:w.had?w.had.x:0,hv:w.had?w.had.vx:0,hz:w.had?w.had.z:0,lean:w.held?w.held.lean:0,cam:m.cam});if(hist.length>60)hist.shift();const s=hist[Math.max(0,hist.length-1-late)];let to=null;
    const run=B.RUN+B.MORE*w.got,blind=/^(hug|bonk|bed|up)$/.test(s.fs),near=x=>s.cam>P.greed||!blind&&Math.abs(s.fx-x)+nerve<SEE+P.margin+(s.fs==='run'?run*R*.9:0),blindFor=()=>s.fs==='hug'?B.HUG-s.ft-R:s.fs==='bonk'?B.BONK-s.ft-R:s.fs==='bed'?1e6:s.fs==='up'?w.bed-s.ft-R:0;
    const have=(x,fl)=>{let b=blindFor(),fx=s.fx,q=0;if(b>1e5)return w.bed+B.OH+Math.max(0,(Math.abs(fx-x)-SEE)/run);if(b>fl)q=b-fl;else{const idle=Math.max(0,fl-Math.max(0,b)-B.LOOK);if(/^(on|run|see)$/.test(s.fs))fx=m.to||fx;fx=Math.max(B.DOOR,fx-idle*B.WALK);}return q+B.OH+Math.max(0,(Math.abs(fx-x)-SEE)/run);};
    const fl=x=>Math.abs(w.x-x)<5?0:Math.abs(w.x-x)/2.1+22,need=(o,d)=>(B.UP-Math.max(0,o.z-(o.z>0?B.CHUTE*d:0)))/B.RISE*(1.08+E*.006)+B.GROW;
    if(mode==='think'&&pause>0){pause--;return[null,false];}
    if(mode==='think'){press=false;const left=w.things.filter(o=>o.p&&!o.gone),free=left.filter(o=>!hid(o)),cow=T_('cow');let best=1e9,plan=null;
      for(const o of free)for(let d=fl(o.x);d<260;d+=6){const n=need(o,d);if(have(o.x,d)>=n*care){if(d+n<best){best=d+n;plan={o,d};}break;}}      // how soon could each be done from here, waiting included
      for(const o of left){const x=o.x<150?B.W-22:22,cv=hid(o);if(P.plain&&!cv)continue;const c=(cv||!cow.moved&&m.at!==cow&&Math.abs(cow.x-x)<70)?cow:null,g=c?fl(cow.x)+Math.abs(cow.x-x)/B.LOADED+20:fl(x),q=g+Math.max(0,Math.abs(s.fx-x)-SEE)/run*.6+B.OH+Math.abs(x-o.x)/2.1+22+need(o,g+120)+(c&&!cv?-20:0);   // or send him to the other end first, with the cow
        if(blind&&s.fs!=='bed'||!c&&Math.abs((s.fs==='on'?m.to:s.fx)-x)<60)continue;if(q<best){best=q;plan={o,D:c,x};}}
      if((!plan||best>330)&&P.half!==0)for(const o of free)if(have(o.x,fl(o.x))>=60&&!(o.z>8&&fl(o.x)<9))plan={o,d:fl(o.x)};                       // or half of it now
      if(P.slip&&free.length&&r()<P.slip/(plan&&plan.d>fl(plan.o.x)+8?12:1)){const o=free[r()*free.length|0];plan={o,d:fl(o.x)};}                        // he doesn't think, he just goes
      if(!plan)return[null,false];T=plan.o;D=plan.D;judge();
      if(plan.d!==undefined){if(plan.d>fl(T.x)+8&&Math.abs(w.x-T.x)<14)return[null,false];aim=Math.abs(w.x-T.x)<4+E*.4?w.x:aimAt(T.x);mode='fly';}
      else{side=plan.x>120?1:-1;aim=D?aimAt(cow.x):plan.x;mode=D?'flycow':'flylure';}}
    // what hangs there swings: go with it, and lean the way it leans before it jumps. What has slipped out is still in reach
    const follow=()=>{if(!w.had||s.hang!==w.had)return null;const o=s.hx+s.hv*late*.5-w.x,wide=B.GRAB-(B.GRAB-B.TOP)*Math.min(1,s.hz/B.UP);if(s.lean&&r()<P.lean)return w.x+s.lean*9;return Math.abs(o)>wide*P.ease||!s.held?s.hx+s.hv*late*.5:null;};
    if(mode==='flylure'){to=aim;if(there(aim)||Math.abs(aim-w.x)<3){mode='lure';wait=0;judge();}}
    else if(mode==='lure'){press=true;wait++;if(near(w.x)||wait>300||s.fs==='hug'){press=false;miss=0;mode='think';}}
    else if(mode==='flycow'){to=aim;if(there(aim)){mode='cow';wait=0;judge();if(near(w.x)){mode='settle';wait=0;}}}
    else if(mode==='cow'){press=true;wait++;if(wait>B.GROW+late+10&&s.held!==D){press=false;mode='settle';wait=0;miss++;}
      else{const goal=side>0?B.W-26:30;if(D.z>12)to=goal;if(near(w.x)||D.z>12&&Math.abs(w.x-goal)<6&&!/^(bed|up|see)$/.test(s.fs)&&Math.abs(s.fx-w.x)<B.ON){press=false;mode='settle';wait=0;miss=0;}}}
    else if(mode==='settle'){if(++wait>8+R)mode='think';}
    else if(mode==='fly'){press=false;to=aim;if(there(aim)){mode='hold';wait=0;judge();if(near(w.x)){mode='settle';wait=0;}}}
    else if(mode==='hold'){press=true;wait++;if(got){press=false;mode='think';pause=R;miss=0;}else if(wait>B.GROW+late+10&&s.held!==T&&!(w.had===T&&T.z>4&&Math.abs(T.x-w.x)<30)){press=false;mode='settle';wait=0;miss++;}else if(near(w.x)){press=false;mode='settle';wait=0;}else to=follow();}
    return[press||to!==null?to:null,press];};}
/** The first night of anybody: over a parcel, down with the thumb, and hope */
function hope(P,w,B,r){let mode='think',T=null,aim=0,wait=0;return()=>{const got=w.ev.includes('got');if(mode==='think'){T=w.things.filter(o=>o.p&&!o.gone).sort((a,b)=>Math.abs(a.x-w.x)-Math.abs(b.x-w.x))[0];aim=T.x+(r()*2-1)*P.off;mode='fly';}
  if(mode==='fly'){if(Math.abs(w.x-aim)<3.5&&Math.abs(w.v)<.35){mode='hold';wait=0;}return[aim,false];}
  if(got||++wait>B.UP+110){mode='think';return[null,false];}return[null,true];};}
/** The first night of somebody who lets go. Takes the nearest parcel, lets go when he comes near, waits until he is gone, comes back; carries the cow out of the way. It never comes to mind that he can be sent somewhere.
 *  P.green: hasn't seen him do it yet. Holds on until the camera comes up, and then it takes a fifth to nearly half a second to understand */
function dodge(P,w,B,r){const hist=[],hid=hides(w,B),n=()=>(r()+r()+r()+r()-2)*1.2,cow=w.things.find(o=>o.k==='cow');let mode='think',T=null,wait=18,aim=0,safe=0,goal=0,had=0,green=P.green?12+Math.floor(r()*16):0,seen=0;const judge=()=>{safe=B.LAMP+B.GRAB+6+n()*6;};judge();
  return()=>{const m=w.man;hist.push({x:m.x,s:m.s,t:m.t,cam:m.cam,held:w.held,hx:w.held?w.held.x+w.held.vx*P.late*.5:0,o:w.held?Math.abs(w.held.x-w.x):0,lean:w.held?w.held.lean:0});if(hist.length>60)hist.shift();const s=hist[Math.max(0,hist.length-1-P.late)],near=x=>!/^(hug|bonk|bed)$/.test(s.s)&&!(s.s==='up'&&s.t<66)&&Math.abs(s.x-x)<safe+(s.s==='run'?P.late*1.2:0),think=(k=18)=>{mode='think';wait=k;judge();return[null,false];};
    if(mode==='think'){if(--wait>0)return[null,false];const free=w.things.filter(o=>o.p&&!o.gone&&!hid(o)).sort((a,b)=>Math.abs(a.x-w.x)-Math.abs(b.x-w.x));let o=free[0];if(o&&near(o.x))o=free.filter(o=>!near(o.x)).sort((a,b)=>Math.abs(b.x-s.x)-Math.abs(a.x-s.x))[0];if(free.length&&!o||!free.length&&near(cow.x))return think(8);
      T=o||cow;goal=s.x<cow.x?205:35;aim=reach(T.x+n()*P.off);mode='fly';return[null,false];}
    if(mode==='fly'){if(Math.abs(w.x-aim)<3&&Math.abs(w.v)<.35){if(near(w.x))return think(10);mode='hold';wait=0;judge();had=w.got;}return[aim,false];}
    wait++;if(w.got>had)return think(P.late+18);if(green){if(m.cam&&++seen>=green){green=0;return think(30);}}else if(near(w.x)||s.cam)return think();if(wait>B.GROW+P.late+12&&s.held!==T&&w.held!==T)return think();
    if(T===cow){if(T.z>14&&Math.abs(w.x-goal)<8)return think();return[T.z>10?goal:null,true];}return[s.lean?w.x+s.lean*8:s.held===T&&s.o>5?s.hx:null,true];};}
/** Hammers a rhythm. fly: from one parcel to the next */
const hammer=(beat,fly)=>(P,w,B)=>()=>{const g=w.things.filter(o=>o.p&&!o.gone).sort((a,b)=>Math.abs(a.x-w.x)-Math.abs(b.x-w.x))[0];return[fly?g.x:null,w.t%beat<beat*.6];};
/** "Timing hits" off: he only moves while it is light, so there is all the time in the world to think */
function calm(P,w,B,r){let mode='think',aim=0,T=null,wait=0,D=null;const T_=k=>w.things.find(o=>o.k===k),aimAt=x=>reach(x+(r()*2-1)*P.off),there=a=>Math.abs(w.x-a)<3.5&&Math.abs(w.v)<.35,hid=hides(w,B),under=()=>w.things.find(o=>o.p&&!o.gone&&hid(o));let U=null;
  return()=>{const got=w.ev.includes('got'),shy=w.ev.includes('shy');
    if(mode==='think'){if(++wait<=P.late)return[null,false];wait=0;const f=w.man.x,free=w.things.filter(o=>o.p&&!o.gone&&!hid(o)).sort((a,b)=>Math.abs(b.x-f)-Math.abs(a.x-f)),o=free[0];
      if(o&&Math.abs(o.x-f)-B.LAMP-B.GRAB>Math.min(30,(B.UP-o.z)*.66-20)){T=o;aim=aimAt(o.x);mode='fly';}else if(Math.abs(T_('cow').x-f)>B.LAMP+B.GRAB+10&&(!free.length||under())){D=T_('cow');U=under()||null;aim=aimAt(D.x);mode='flycow';}else{aim=(o?o.x:f)<120?B.W-22:20;if(Math.abs(aim-f)<40)aim=B.W-aim;T=null;mode='fly';}}
    if(mode==='fly'){if(there(aim)||Math.abs(aim-w.x)<3){mode='hold';wait=0;return[null,true];}return[aim,false];}
    if(mode==='hold'){if(shy||got||++wait>500||T&&wait>P.late&&w.held!==T){mode='think';wait=0;return[null,false];}return[null,true];}
    if(mode==='flycow'){if(there(aim)){mode='cow';wait=0;return[null,true];}return[aim,false];}
    if(shy||++wait>P.late&&w.held!==D||U&&Math.abs(D.x-U.x)>40){mode='think';wait=0;return[null,false];}return[D.z>12?(U?U.x<150:w.man.x<D.x)?B.W-26:30:null,true];};}

// ── the page around it, in a browser ──
async function page(){
  const{chromium}=require('playwright'),b=await chromium.launch(),phone=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true});p.on('pageerror',e=>{bad++;console.log('PAGEERROR',e.message);});await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?test&touch');await p.waitForFunction(()=>window.Test&&Test.manual);
    await p.evaluate(async src=>{await Test.start({map:'shiphold',at:'start',quest:'c6_beam',flags:{chapter:6,ch06_cow:1},party:[['stag',28]]});eval(src);
      const ev=(k,x,y)=>{const r=SCREEN.getBoundingClientRect();SCREEN.dispatchEvent(new PointerEvent(k,{clientX:r.left+x*r.width/GW,clientY:r.top+y*r.height/GH,pointerType:'touch',pointerId:7,cancelable:true}));};
      window.B_={fg:null,async run(n=1){await Test.run(n,false);},async show(n){for(let i=0;i<n;i++){await Test.run(1,false);Main.draw();}},finger(x,y=260){if(x===null){if(this.fg)ev('pointerup',...this.fg);this.fg=null;return;}ev(this.fg?'pointermove':'pointerdown',x,y);this.fg=[x,y];},async tap(x,y){this.finger(x,y);await this.show(3);this.finger(null);await this.show(3);},async key(k,n=2){Input.press(k,'touch');await this.show(n);Input.release(k);await this.show(3);},
        /** A mini game the way a chapter starts it */
        open(o){const q={r:null};S.mini('ch06_crane',o).then(r=>q.r=r);return q;},get s(){return Scenes.top;},
        /** Hold the light on until he takes his picture, or until the front page is up */
        async caught(also){if(this.s.mode==='fly')await this.run(4);for(let i=0;i<3000&&this.s.mode!=='page';i++){if(this.s.mode==='fly'&&!this.s.w.wait){if(!Input.held('a'))Input.press('a','touch');}else{Input.release('a');if(also&&this.s.mode!=='fly')also();}await this.run();if(this.s.snap)Main.draw();}Input.release("a");await this.run(100);Main.draw();await this.run(2);Main.draw();return this.s.mode==='page';},
        /** Plays with real fingers until it has won. Gives back the nights it took */
        async play(i){const P={late:9,off:3,margin:-4,greed:3,slip:.03,lean:.8,ease:.55};for(let n=1;n<9;n++){const s=this.s,w=s.w,r=seeded(i*31+n),think=brain(P,w,s.rules,r);while(!w.over){const[to,on]=think();this.finger(to===null&&!on?null:Math.round((to===null?w.x:to)*2));await this.run();}this.finger(null);if(w.over==='win')return n;await this.run(120);Main.draw();await this.tap(130,400);}return 0;}};
    },'window.reach='+reach.toString()+';window.hides='+hides.toString()+';window.brain='+brain.toString());return p;};
  let bad=0;const rule=(ok,t,why='')=>{if(!ok)bad++;console.log((ok?'  ok     ':'  WRONG  ')+t+(why!==''?'  ('+why+')':''));},p=await phone(390,844);
  const r=await p.evaluate(async()=>{const o={},B=B_;Test.fast=false;
    let q=B.open({must:true});await B.run(5);o.nights=await B.play(3);await B.show(125);o.late=[B.s.head,!!B.s.paper,B.s.w.held===null];await B.run(130);o.win=q.r;o.best=G.stats.scores.ch06_crane;
    q=B.open({must:true});await B.run(5);o.p1=await B.caught();o.b1=UI.items.map(i=>i.id).join();await B.key('a',15);o.again=B.s.mode;o.bed=[B.s.w.man.s,B.s.w.pulls,B.s.w.t];await B.caught();await B.tap(240,400);o.tapped=B.s.mode;
    o.old=[];o.old.push(await B.caught(()=>B.finger(330,392)));B.finger(null);await B.show(6);o.old.push(B.s.mode,!!q.r);B.s.begin();o.old.push(await B.caught(()=>Input.press('right','touch')));Input.release('right');await B.show(4);o.old.push(UI.isFocus('again'));await B.key('a');o.old.push(B.s.mode,!!q.r);o.p3=await B.caught();o.b3=UI.items.map(i=>i.id).join();await B.key('right');await B.key('a');await B.run(5);o.enough=q.r;
    q=B.open({});await B.run(5);await B.caught();o.fun=UI.items.map(i=>i.id).join();await B.tap(350,400);await B.run(5);o.stop=q.r;
    q=B.open({must:true});await B.run(5);const leave=async()=>{await B.key('b');await B.run(60);const d=!!Dialog.active;for(let i=0;i<9&&Dialog.active&&!Dialog.active.choices;i++)await B.key('a');await B.run(30);await B.key('down');await B.key('a');await B.run(40);return d;};o.ask=await leave();o.back=Scenes.is('ch06_crane')&&!q.r;await leave();await B.run(60);o.offer=!!Dialog.active;for(let i=0;i<4&&!q.r;i++){await B.key('down');await B.key('a');await B.run(30);}o.last=q.r;
    Test.fast=true;q=B.open({must:true});await B.run(20);o.fast=q.r;return o;});
  rule(r.nights>0&&r.win&&r.win.win&&r.win.score===r.best,'real fingers win it, and the score is kept',r.nights+' nights, '+JSON.stringify(r.win));rule(r.late[0]&&r.late[1],'he presses too late, and there is a paper about it',r.late[0]);rule(r.p1&&r.b1.includes('again')&&!r.b1.includes('enough'),'first front page: Again');rule(r.again==='fly'&&r.tapped==='fly','Again works with the button and with a tap');rule(r.bed[0]==='bed'&&r.bed[1]===0,'a thumb that stays on Again does not wake him',r.bed.join(' '));rule(r.old.join()==='true,page,false,true,true,fly,false','a finger or a thumb that was down before the page came chooses nothing',r.old.join());
  
  rule(r.p3&&r.b3.includes('enough')&&r.enough&&r.enough.win&&r.enough.skipped,'third front page: Good enough lets you through',JSON.stringify(r.enough));rule(r.fun.includes('enough')&&r.stop&&!r.stop.win,'for fun it says Stop, and stops',JSON.stringify(r.stop));rule(r.ask&&r.back&&r.offer&&r.last&&r.last.win,'Stop on the road: once more, then you are let through',JSON.stringify([r.ask,r.back,r.offer,r.last]));rule(r.fast&&r.fast.win,'Test.fast wins at once');
  if(A.shots){fs.mkdirSync(A.shots,{recursive:true});for(const[name,w,h]of[['tall',390,844],['wide',844,390]]){const p=await phone(w,h),snap=async(n,f)=>{await p.evaluate(f);await p.evaluate(()=>Main.draw());await p.screenshot({path:path.join(A.shots,name+'_'+n+'.png')});};
      await snap('1start',async()=>{Test.fast=false;Input.mode='touch';B_.open({must:true});await B_.run(50);});await snap('2cow',async()=>{Input.press('a','touch');await B_.run(110);});await snap('3runs',async()=>{Input.press('right','touch');await B_.run(70);Input.release('right');});await snap('4camera',async()=>{const m=B_.s.w.man;for(let i=0;i<300&&m.cam<8;i++)await B_.run();});await snap('5page',async()=>{await B_.run(20);await B_.show(100);Input.release('a');});
      await snap('6dawn',async()=>{await B_.key('a');const w=B_.s.w;await B_.run(60);w.t=B_.s.rules.NIGHT-200;await B_.run(20);});await snap('7dawnpage',async()=>{await B_.run(180);await B_.show(150);});
      await snap('8chute',async()=>{await B_.key('a');const w=B_.s.w,o=w.things[2];w.things[5].x=60;w.x=o.x;w.v=0;Input.press('a','touch');for(let i=0;i<200&&o.z<70;i++)await B_.run();Input.release('a');await B_.run(16);});const won=async how=>{const s=B_.s;Input.releaseAll();s.begin();await B_.run(3);const w=s.w,m=w.man,cow=w.things[5];for(const o of w.things.slice(0,2))o.gone=true;w.got=2;const o=w.things[2];w.x=o.x=150;o.z=s.rules.UP-3;m.s='look';m.x=70;cow.x=100;if(how==='hug'){m.s='hug';m.at=cow;m.x=78;m.d=1;m.t=20;}if(how==='close'){m.s='run';m.x=118;m.cam=9;}Input.press('a','touch');await B_.run(20);Input.release('a');await B_.show(66);};
      await p.evaluate('window.won='+won.toString());await snap('9won',()=>won());await snap('10cow',()=>B_.show(60));await snap('11hug',async()=>{await won('hug');await B_.show(60);});await snap('12close',async()=>{await won('close');await B_.show(60);});}}
  await b.close();console.log('\n'+(bad?bad+' WRONG':'0 wrong'));process.exit(bad?1:0);}

if(A.page)page().catch(e=>{console.error(e);process.exit(2);});else{
const N=+A.nights||200,SEED=+A.seed||7,g=load(),sc=g.SCENE,I=g.Input;if(!sc)throw new Error('no ch06_crane in js/chapters/ch06.js');
Math.random=seeded(SEED);if(A.set)for(const q of A.set.split(',')){const[k,v]=q.split('=');sc.rules[k]=+v;}
const fresh=(o={})=>{g.Opts.timing=!o.calm;g.RESULT=null;I.releaseAll();I.edge={};I.hold=null;const s=Object.create(sc);s.t=0;s.enter({must:!o.fun});if(o.n){s.n=o.n;s.begin();}return s;},frame=s=>{s.t++;s.update();I.endFrame();};
/** One night. n: how many came before it (0: the first one, always the same field). down: so many frames of a thumb that is still on the button */
function night(mind,P,hand,i,o={}){const r=seeded(i*7919+SEED*13);Math.random=seeded(i*104729+SEED);const s=fresh(o),w=s.w,B=sc.rules,ps=w.things.filter(q=>q.p).sort((a,b)=>a.x-b.x),cow=w.things[5];if(o.at!==undefined)w.x=w.things[o.at].x;
  const think=mind(P,w,B,r),L={by:{},cam:0,deal:ps.map(q=>q.i).join('')+ps.findIndex(q=>Math.abs(q.x-cow.x)<B.COWR),first:''},from=o.down||0;while(!w.over&&w.t<20000){const[to,on]=w.t<from?[null,true]:w.t<from+4?[null,false]:think();HANDS[hand](I,w,B,to,on);frame(s);for(const e of w.ev){L.by[e]=(L.by[e]||0)+1;if(e==='got'&&!L.first)L.first=w.last+'/'+ps.indexOf(w.things[w.last]);}if(o.log)o.log(w);}
  L.win=w.over==='win';L.over=w.over;L.sec=w.t/60;L.got=w.got;L.score=L.win?s.score():0;L.pulls=w.pulls;while(L.win&&!g.RESULT)frame(s);L.result=g.RESULT;return L;}
const pct=x=>(100*x).toFixed(x>0&&x<.1?1:0)+'%',avg=(l,f)=>l.length?l.reduce((s,q)=>s+f(q),0)/l.length:0;
if(A.one){let was='';night({calm,dodge,hope}[A.one]||brain,A.one==='calm'?{late:90,off:12}:WHO[A.one]||WHO.normal,A.taps?'taps':'keys',+A.i||3,{calm:A.one==='calm',n:+A.n||0,log:w=>{const h=w.held,q=[w.man.s,h?h.k:'-',w.lit>=8?'light':'dark',w.got].join(' ');if(q!==was||w.ev.length){console.log(String(w.t).padStart(5),'ship',w.x.toFixed(0).padStart(4),'he',w.man.x.toFixed(0).padStart(4),q.padEnd(24),w.things.slice(0,3).map(o=>(o.gone?'in':o.x.toFixed(0)+(o.z>0?'^'+o.z.toFixed(0):'')).padEnd(7)).join(' '),w.ev.join(' '));was=q;}}});process.exit();}
let bad=0;const rule=(ok,t,why='')=>{if(!ok)bad++;console.log((ok?'  ok     ':'  WRONG  ')+t+(why!==''?'  ('+why+')':''));},T={},t0=Date.now();
// The goals leave room for the dice: with 200 nights a number moves 5 percent to either side (nine seeds: good with the pad 76 to 84%, clumsy 26 to 36%)
console.log('player     hand   wins   photo  dawn   won after  lost after  score 10/50/90%   3 pulls  slips / caught in the air');
const row=(name,mind,P,hand,o={},n=N)=>{const l=[];for(let i=1;i<=n;i++)l.push(night(mind,P,hand,i,o));const W=l.filter(q=>q.win),X=l.filter(q=>!q.win),S=W.map(q=>q.score).sort((a,b)=>a-b),q=u=>S.length?S[Math.floor(u*(S.length-1))]:'-';
  T[name+hand]={win:W.length/n,sec:avg(W,q=>q.sec),S:q(.5),l,three:W.filter(q=>q.pulls===3).length/n};
  console.log(name.padEnd(10),hand.padEnd(6),pct(W.length/n).padEnd(6),pct(l.filter(q=>q.over==='seen').length/n).padEnd(6),pct(l.filter(q=>q.over==='dawn').length/n).padEnd(6),(avg(W,q=>q.sec).toFixed(0)+' s').padEnd(10),(avg(X,q=>q.sec).toFixed(0)+' s').padEnd(11),(q(.1)+' / '+q(.5)+' / '+q(.9)).padEnd(17),pct(W.filter(q=>q.pulls===3).length/Math.max(1,W.length)).padEnd(8),avg(l,q=>q.by.slip||0).toFixed(1)+' / '+avg(l,q=>q.by.again||0).toFixed(1));return T[name+hand];};
const few=Math.min(N,200),GREEN=Object.assign({green:1},WHO.normal);
for(const hand of['keys','taps']){if(A.who){for(const k of A.who.split(','))row(k,brain,WHO[k],hand,{n:1});continue;}
  row('1st: new',dodge,GREEN,hand);row('1st: lets go',dodge,WHO.normal,hand,{},few);row('1st: hopes',hope,WHO.normal,hand,{},few);for(const k of Object.keys(WHO))row(k,brain,WHO[k],hand,{n:1});row('hopes',hope,WHO.normal,hand,{n:1},few);row('no speed',calm,{late:90,off:12},hand,{calm:true,n:1},few);row('1st: no sp.',calm,{late:90,off:12},hand,{calm:true},few/2);}
if(A.who)process.exit();let ham=0,hn=0;for(const hand of['keys','taps'])for(const beat of[10,14,20,26,32,40,60,90,140,200])for(const fly of[0,1])for(let i=0;i<Math.min(60,N);i++){hn++;if(night(hammer(beat,fly),{},hand,i+1,{at:i%3,n:i%2}).win)ham++;}
// somebody new, night after night: holds on until he takes his camera out, then knows about the dark, then that he can be sent away
const BY={};console.log('');for(const hand of['keys','taps']){const by=[0,0,0,0,0,0,0];let spent=0,c=0;for(let i=1;i<=few;i++)for(let k=0;k<7;k++){const q=night(k?brain:dodge,k?Object.assign({},WHO.normal,k<2?{slip:.3,plain:true}:{}):GREEN,hand,i*11+k,{n:k});spent+=q.sec+4;if(q.win||k===6){by[k]+=q.win?1:0;break;}}
  BY[hand]=by.map(q=>(c+=q)/few);console.log(hand+': somebody new has won by night '+BY[hand].map((q,i)=>(i+1)+': '+pct(q)).join('  ')+'   ('+(spent/few).toFixed(0)+' s until then)');}
console.log('');
for(const hand of['keys','taps']){const t=k=>T[k+hand],v=t('normal').win,all=['clumsy','normal','good','careful','1st: new'].flatMap(k=>t(k).l).filter(q=>q.win);console.log(hand);rule(t('1st: new').win>=.3&&t('1st: new').win<=.65,'somebody new wins about every second first night',pct(t('1st: new').win));rule(BY[hand][2]>=.8&&BY[hand][4]>=.95,'nearly always by the third',BY[hand].slice(0,5).map(pct).join(' '));
  rule(v>=.55&&v<=.9,'somebody ordinary who knows the plan usually wins',pct(v));rule(t('good').win>=.72,'somebody good nearly always',pct(t('good').win));rule(t('clumsy').win>=.08&&t('clumsy').win<=.42,'somebody clumsy now and then',pct(t('clumsy').win));
  rule(t('1st: hopes').win<=.02&&t('hopes').win<=.02,'holding the button and hoping is not enough',pct(t('1st: hopes').win)+', '+pct(t('hopes').win));for(const k of['no speed','1st: no sp.'])rule(t(k).win===1,'"Timing hits" off: everybody, however slow'+(k==='no speed'?'':', on the first night too'),pct(t(k).win)+(t(k).win<1?', not night '+(t(k).l.findIndex(q=>!q.win)+1):''));rule(t('normal').sec>=15&&t('normal').sec<=36,'a night that is won takes 15 to 36 seconds',t('normal').sec.toFixed(0)+' s');rule(t('careful').S>=t('normal').S,'who drops nothing scores more',t('careful').S+' against '+t('normal').S);
  rule(all.every(q=>q.result&&q.result.win&&q.result.score===q.score&&q.result.pulls===q.pulls),'win, score and pulls come back',all.length+' wins');}
// the field is dealt anew: can every deal be won, and is there one plan for all of them?
{const all=['keys','taps'].flatMap(h=>['normal','good','careful'].flatMap(k=>T[k+h].l)),W=all.filter(q=>q.win),deals=new Set(all.map(q=>q.deal)),won=new Set(W.map(q=>q.deal)),f={};for(const q of W)f[q.first]=(f[q.first]||0)+1;const top=Object.keys(f).sort((a,b)=>f[b]-f[a]);
  console.log('both');rule(deals.size===18&&won.size===18,'all eighteen fields turn up, and each can be won',deals.size+', '+won.size);rule(top.length>=8&&f[top[0]]/W.length<.3,'no first move that is always right',top.length+' of 9 parcels and places come first in a win, the commonest in '+pct(f[top[0]]/W.length));}
rule(ham===0,'hammering never',ham+' of '+hn);
// ── is it fair? each of these happened to somebody ──
{const B=sc.rules,on=()=>{if(!I.held('a'))I.press('a','touch');},go=(s,n,f)=>{for(let i=0;i<n&&!s.w.over;i++){if(f)f(i);frame(s);}},set=o=>{Math.random=seeded(5);const s=fresh(Object.assign({n:1},o)),w=s.w;go(s,3);for(const q of w.things)if(!q.p)q.x=[20,30,40][w.things.indexOf(q)-3];return s;};
  const beds=[];for(const hand of['keys','taps'])for(const n of[0,1])for(const len of[5,9,15,40]){Math.random=seeded(3);const s=fresh({n});go(s,len,()=>{if(hand==='keys')on();else I.hold={x:240,y:300};});beds.push(s.w.man.s==='bed'&&!s.w.pulls&&!s.w.lit);I.releaseAll();I.hold=null;go(s,2);go(s,30,()=>{if(hand==='keys')on();else I.hold={x:Math.round(s.w.x*2),y:300};});beds.push(s.w.lit>0);}rule(beds.every(q=>q),'the press that starts the night is not the light, the next one is',beds.filter(q=>!q).length+' wrong of '+beds.length);
  const tie=[];for(const late of[0,1]){const s=set(),w=s.w,o=w.things[0];w.x=o.x=150;w.man.s='run';w.man.x=130;w.man.cam=0;go(s,B.GROW+2,()=>{on();w.man.cam=0;});o.z=B.UP-B.RISE*(1+late);w.man.cam=B.CAM-1;on();frame(s);tie.push(w.got+w.over);}rule(tie.join()==='1,0seen','a parcel that goes in as he presses is in; one frame later he has his picture',tie.join(', '));
  {const s=set(),w=s.w,m=w.man,at={};w.x=150;m.s='hug';m.at=w.things[5];m.t=0;m.x=128;w.things[0].x=150;go(s,B.HUG+90,()=>{on();for(const e of w.ev)if(!at[e])at[e]=w.t;if(w.held)w.held.z=20;});for(const e of w.ev)if(!at[e])at[e]=w.t;const warn=at.photo-at.pat;rule(at.pat<at.see&&at.see<at.cam&&warn>=50&&at.photo-at.see>=30,'he lets go of the cow, sees the light, takes out the camera, and only then the picture',JSON.stringify({pat:at.pat,see:at.see,cam:at.cam,photo:at.photo}));}
  {const l=[];for(const x of[2,12,18,453,466,478]){const s=set(),w=s.w;go(s,240,()=>{I.hold={x,y:300};});l.push(w.lit>0);}rule(l.every(q=>q),'a finger at the very edge is light too',l.filter(q=>q).length+' of '+l.length);}
  {const s=set({calm:true}),w=s.w,o=w.things[0];w.things[1].x=w.things[2].x=100;w.x=220;o.x=227.9;o.z=84;go(s,40);w.man.x=30;w.man.s='look';go(s,60,on);rule(o.gone||w.held===o,'"Timing hits" off: what hangs at the wall can be reached',o.x.toFixed(1));}
  {const s=set({calm:true}),w=s.w,m=w.man;w.x=150;m.x=130;m.s='on';let top=0;go(s,120,()=>{on();top=Math.max(top,m.cam);});rule(!w.over&&!w.lit&&top>=B.CAM-1,'"Timing hits" off: one sees why the light goes out',top.toFixed(0));}
  {const s=set(),w=s.w,o=w.things[0];w.x=o.x=150;o.z=60;w.things[5].x=150;w.things[1].x=w.things[2].x=60;go(s,B.GROW+4,on);rule(w.held===o,'a parcel in the air is caught, not the cow below it',w.held?w.held.k:'-');}
  {let n=0;for(let i=0;i<40;i++){Math.random=seeded(i+1);const s=fresh({fun:true}),q=s.w.things.filter(q=>q.p).sort((a,b)=>a.x-b.x).map(q=>q.i).join('');if(q!=='021')n++;}rule(n>20,'for fun it is dealt from the first night',n+' of 40 are another field');}}
console.log('\n'+(bad?bad+' WRONG':'0 wrong')+', '+((Date.now()-t0)/1000).toFixed(0)+' s');process.exit(bad?1:0);}
