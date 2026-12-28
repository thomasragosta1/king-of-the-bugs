// node tools/app.js [seed] [runs]  → tests of js/core/app.js, the page's side of the iPhone app (docs/APP.md), with pretend iPhones. About 70 s.
//   1. every case of Cloud.decide(), and Trail
//   2. two pretend phones and a pretend iCloud in Node: the cases worth thinking about, one by one, then hundreds of random steps.
//      What is checked in the end: nothing somebody played has vanished without the player saying yes to it
//   3. the real game in Chromium with a pretend iPhone behind it: screens, words, buttons, being killed and started again, also at the wrong moment
//   4. the website: nobody can switch the app on by an address, and storage behaves as it always did
//   5. a real thumb, picture by picture: double taps, swipes and hurry never buy, use up, choose or run by accident. Only this: THUMBS=1
// APP_SHOTS=folder also takes a picture of every screen that is different in the app.
const fs=require('fs'),path=require('path'),vm=require('vm'),http=require('http'),{webcrypto}=require('crypto');
const ROOT=path.resolve(__dirname,'..'),SEED=+process.argv[2]||Date.now()%1e6,RUNS=+process.argv[3]||40,T0=Date.now();
let good=0;const bad=[];const ok=(c,what)=>{if(c)good++;else{bad.push(what);console.log('  FAILED: '+what);}return!!c;};
const same=(a,b,what)=>ok(JSON.stringify(a)===JSON.stringify(b),`${what}: ${JSON.stringify(a)} should be ${JSON.stringify(b)}`);
const section=s=>console.log(`${((Date.now()-T0)/1000).toFixed(1)}s  ${s}`);
const settle=()=>new Promise(r=>setImmediate(()=>setImmediate(r)));

// ═════════ pretend phones in Node ═════════
const FILES=['core/app','core/util','core/state','data/bugs','data/moves'].map(f=>new vm.Script(fs.readFileSync(path.join(ROOT,'js',f+'.js'),'utf8'),{filename:f+'.js'}));
// just enough of the rest of the game for app.js and state.js to run
const REST=new vm.Script(`
const Notebook={count:()=>0},FishLog={name:m=>m},MenuKit={clock:s=>Math.floor(s/60)+' min'};
const UI={toasts:[],toast(msg){this.toasts.push({msg});said.push(msg);}},Script={},Dialog={},Fish={},Fx={to:async()=>{}},Input={order:[],releaseAll(){},mode:'touch'},Main={bad:0};
const World={map:null,player:null,lock:0};
const Scenes={stack:['title'],is(n){return this.stack[this.stack.length-1]===n;},has(n){return this.stack.includes(n);},push(n,a){return n==='confirm'?Promise.resolve(answer(a)):Promise.resolve(null);},reset(n){this.stack=[n];if(n==='title')title();}};
const title=()=>{Scenes.stack=['title'];World.map=World.player=null;currentSlot=null;Cloud.look(true);};
App.play=n=>{if(!Save.load(n))return false;Scenes.stack=['world'];World.map={id:G.map};World.player={x:1,y:1,dir:'down',moving:false};return true;};
const T={App,Store,Trail,Cloud,Save,Opts,UI,Scenes,World,title,get G(){return G;},set G(v){G=v;},get slot(){return currentSlot;},set slot(v){currentSlot=v;},fresh:freshState};globalThis.T=T;`);
/** iCloud: the last writer of a key wins, and "last" is not always who you would think */
class Server{constructor(rand){this.all={};this.rand=rand;}}
class Phone{
  constructor(name,server,rand,o={}){Object.assign(this,{name,server,rand,files:{},kv:{},dirty:new Set(),online:true,clock:Date.UTC(2026,11,27)+(o.skew||0),now:1000,box:[],events:[],said:[],asked:[],full:false,broken:false,cloudOn:true,sent:0,answer:()=>false},o.with||{});this.boot();}
  /** The app starts (again), with nothing but what is on the disk and in the phone's copy of iCloud */
  boot(){this.box=[];this.events=[];const me=this,ctx=this.ctx={console:{warn(){},log(){},error(...a){me.errors=(me.errors||0)+1;console.log(me.name,...a);}},TextEncoder,TextDecoder,crypto:webcrypto,btoa,atob,URL,said:this.said,answer:a=>{me.asked.push(a);return me.answer(a);},
      location:{protocol:'http:',search:''},performance:{now:()=>me.now},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:f=>f(),addEventListener(){},navigator:{userAgent:'x'},document:{addEventListener(){}},
      __APP__:{pretend:true,v:1,version:'1.0',build:'1',store:Object.assign({},this.files),cloud:this.cloudOn?Object.assign({},this.kv):null},
      webkit:{messageHandlers:{app:{postMessage:m=>new Promise(r=>me.box.push([JSON.parse(JSON.stringify(m)),r]))}}}};
    ctx.window=ctx;vm.createContext(ctx);ctx.Now=()=>me.clock;vm.runInContext('Date.now=()=>Now();',ctx);for(const f of FILES)f.runInContext(ctx);REST.runInContext(ctx);this.T=ctx.T;this.T.title();}
  /** Swift works through what the page has sent, in order. n: only so many */
  async native(n=1e9){while(this.box.length&&n-->0){const[m,reply]=this.box.shift();reply(this.do(m));await settle();}await settle();}
  do(m){const key=/^[A-Za-z0-9_]{1,64}$/;switch(m.do){
    case'set':if(this.broken||!key.test(m.k))return false;this.files[m.k]=m.v;if(this.onSet)this.onSet(m.k,m.v);return true;
    case'del':if(this.broken)return false;delete this.files[m.k];return true;
    case'cloudSet':this.sent++;if(this.full||m.v.length>400*1024)return false;this.kv[m.k]=m.v;this.dirty.add(m.k);return true;
    case'cloudDel':delete this.kv[m.k];this.dirty.add(m.k);return true;
    default:return true;}}
  /** Killed: some of what the page sent is done, the rest never happens */
  async kill(done=0){await this.native(done);this.boot();}
  /** The phone talks to iCloud. Both changed the same thing: one of them wins, whoever it is. */
  sync(fair){if(!this.online||!this.cloudOn)return;let news=false;const all=this.server.all;for(const k of this.dirty){const mine=this.kv[k],seen=(this.seen||{})[k];if(all[k]!==seen&&!fair&&this.rand()<.5)continue;if(mine===undefined)delete all[k];else all[k]=mine;}
    this.dirty.clear();for(const k of new Set([...Object.keys(all),...Object.keys(this.kv)]))if(all[k]!==this.kv[k]){news=true;if(all[k]===undefined)delete this.kv[k];else this.kv[k]=all[k];}
    this.seen=Object.assign({},all);if(news)this.events.push({why:'server',all:Object.assign({},this.kv)});return news;}
  deliver(i=0){const e=this.events.splice(i,1)[0];if(e)this.T.App.native('cloud',e);}
  /** Everything there is to do gets done */
  async calm(){this.now+=70000;this.clock+=70000;for(let i=0;i<4;i++){await this.native();this.sync();while(this.events.length)this.deliver();if(this.T.Cloud.due)this.T.Cloud.look();await this.native();}}
  // ── what a player does ──
  play(n){return this.T.App.play(n);}
  start(n,name){const t=this.T;t.G=t.fresh();t.G.name=name;t.slot=n;t.Scenes.stack=['world'];t.World.map={id:'dept'};t.World.player={x:1,y:1,dir:'down',moving:false};t.Save.write(n,true);}
  /** One thing happens in the game that nobody wants to lose */
  do_(what,byHand){this.T.G.flags[what]=1;this.T.G.stats.time+=60;return this.T.Save.write(undefined,byHand);}
  walk(){this.T.World.player.x++;this.T.G.stats.time+=60;this.T.Save.write();}
  async tick(n=60){for(let i=0;i<n;i++)this.T.Cloud.tick();await settle();}
  quit(){this.T.Save.write();this.T.title();}
  save(n){const s=this.T.Store.getItem('kotb3_slot_'+n);return s?JSON.parse(s):null;}
  flags(n){const d=this.save(n);return d?Object.keys(d.flags).join(''):null;}
  get slots(){return[0,1,2].map(n=>this.flags(n));}
}
/** Both phones talk until there is nothing more to say */
const meet=async(...p)=>{for(let i=0;i<5;i++)for(const q of p){await q.calm();}};
const entry=(d,o={})=>JSON.stringify(Object.assign({v:1,at:d.savedAt,slot:0,save:JSON.stringify(d)},o));
const two=(rand=Math.random,a={},b={})=>{const s=new Server(rand);return[new Phone('A',s,rand,a),new Phone('B',s,rand,b),s];};
/** A and B have the same adventure: x happened in it */
const shared=async(rand)=>{const[a,b,s]=two(rand);a.start(0,'Mo');a.do_('x',true);a.quit();await meet(a,b);return[a,b,s];};

async function table(){
  section('1. what to do with one adventure');
  const[p]=two(),{Cloud:C,Trail:R}=p.T,none={kind:'none',trail:''},save=t=>({kind:'save',trail:t}),gone=t=>({kind:'gone',trail:t}),d=(m,t,b,pl)=>C.decide(m===null?null:{trail:m,at:5},Object.assign({at:5},t),b,!!pl);
  // the table in docs/APP.md, row by row. a.3 is where both agreed
  same(d('a.3',save('a.3'),'a.3'),'same','same, same');same(d('a.5',save('a.3'),'a.3'),'up','played, same');same(d('a.5',none,'a.3'),'up','played, missing');same(d('a.3',none,undefined),'up','never sent, missing');
  same(d('a.3',save('a.5'),'a.3'),'down','same, played');same(d('a.3',save('a.3 b.2'),'a.3'),'down','same, played on another phone');same(d('a.3',none,'a.3'),'none','same, missing');
  same(d('a.3 c.1',save('a.3 b.2'),'a.3'),'both','played, played');same(d('a.5',save('a.3 b.2'),'a.3'),'both','played, played in the same sitting');same(d(null,save('a.3')),'in','not here, there');same(d(null,none),'none','not here, not there');
  same(d('a.3',gone('a.3'),'a.3'),'erase','same, gone');same(d('a.5',gone('a.3'),'a.3'),'up','played, gone');same(d('a.2',gone('a.3'),'a.2'),'erase','older, gone');same(d('a.3',gone(''),'a.3'),'up','a mark that does not say what was erased erases nothing');
  same([d('a.3',Object.assign(save('a.3'),{at:4})),d('a.3',Object.assign(save('a.3'),{at:6})),d('a.3',Object.assign(save('a.3'),{at:6}),'',1)],['up','down','same'],'only walked about: the later one, never under the thumbs');
  // being played
  same(d('a.3',save('a.3 b.2'),'a.3',1),'ask','same, played, while playing');same(d('a.3',gone('a.3'),'a.3',1),'askErase','same, gone, while playing');same(d('a.4',gone('a.3'),'a.3',1),'up','played, gone, while playing');same(d('a.4',save('a.3 b.2'),'a.3',1),'both','both, while playing');
  // erased here, and iCloud doesn't know or doesn't agree
  const e=(m,t)=>C.decide({erased:m},t);same(e('a.3',save('a.2')),'gone','erased here, older there');same(e('a.3',save('a.3 b.1')),'in','erased here, played on there');same(e('a.3',gone('a.3')),'none','erased on both');same(e('a.3',none),'none','erased here, missing');
  for(const k of['newer','bad'])for(const m of[null,{trail:'a.1'},{erased:'a.1'}])for(const pl of[0,1])same(C.decide(m,{kind:k,trail:''},'a.1',!!pl),'leave',k+' is left alone');
  // iCloud says it agreed though it never arrived: the base must not talk us into anything
  same(d('a.3',save('a.2 b.1'),'a.3'),'both','both believe they agreed');
  ok(R.ok('abc12.3 z.1'),'a trail');for(const t of['','a','a.','A.1','a.1  b.1','a.1 ',' a.1','a.12345678',5,null,'a.1\nb.1'])ok(!R.ok(t),'not a trail: '+t);
  same(R.grow('','q'),'q.1','first');same(R.grow('q.1','q'),'q.2','same sitting');same(R.grow('q.2','r'),'q.2 r.1','next sitting');same(R.head('q.2 r.1'),'r.1','head');ok(R.has('q.12 r.1','q.9')&&!R.has('q.12 r.1','q.13')&&!R.has('qq.12','q.1')&&!R.has('','q.1')&&!R.has('q.1',''),'has');
  let t='';for(let i=0;i<500;i++)t=R.grow(t,'s'+i.toString(36));ok(R.ok(t)&&t.split(' ').length===200&&R.has(t,'s'+(499).toString(36)+'.1'),'a trail stays short');same(R.join('a.3 b.1','a.5 c.2'),'a.5 b.1 c.2','join');
}

async function cases(){
  section('2. two phones, case by case');let a,b,s;
  [a,b]=await shared();same([a.slots,b.slots],[['x',null,null],['x',null,null]],'a new phone gets the adventure');ok(b.said.some(m=>/Found in your iCloud: Mo/.test(m)),'and says so');
  const n0=a.sent+b.sent;await meet(a,b);same(a.sent+b.sent,n0,'our own writes coming back start nothing');
  a.events.push({why:'server',all:Object.assign({},a.kv)},{why:'server',all:Object.assign({},a.kv)});await meet(a,b);same([a.sent+b.sent,a.slots],[n0,['x',null,null]],'the same save arriving twice');
  // played on one, then on the other
  b.play(0);b.do_('y');b.quit();await meet(a,b);same(a.slots,['xy',null,null],'played there: comes down');a.play(0);a.walk();a.quit();await meet(a,b);same(b.slots,['xy',null,null],'walking about is not lost either');same([b.save(0).x,b.save(0).trail],[2,a.save(0).trail],'the place comes along, and is no new point');
  b.play(0);b.walk();b.walk();a.play(0);a.do_('z');a.quit();b.quit();await meet(a,b);same([a.slots,b.slots],[['xyz',null,null],['xyz',null,null]],'walking about on one while the other one plays on makes no second adventure');
  // clocks
  {const r=await(async()=>{const[a,b]=two(Math.random,{skew:9*365*864e5},{skew:-9*365*864e5});a.start(0,'Mo');a.do_('x',true);a.quit();await meet(a,b);b.play(0);b.do_('y');b.quit();await meet(a,b);a.clock-=20*365*864e5;a.play(0);a.do_('z');a.quit();await meet(a,b);return[a.slots,b.slots];})();same(r,[['xyz',null,null],['xyz',null,null]],'clocks 18 years apart, one jumping back');}
  // both offline from the same point: both kept, and both believe iCloud has theirs
  for(const w of[0,1]){[a,b]=await shared(()=>w?.9:.1);a.online=b.online=false;a.play(0);a.do_('a');a.quit();b.play(0);b.do_('b');b.quit();await a.calm();await b.calm();a.online=b.online=true;await meet(a,b);
    for(const p of[a,b])same(p.slots.filter(Boolean).sort(),['xa','xb'],'both played offline: both kept on '+p.name+' '+w);const n=a.sent+b.sent;await meet(a,b);same(a.sent+b.sent,n,'and then it is quiet');same(Object.keys(a.server.all).length<=3,true,'no pile of copies in iCloud');}
  // no slot free
  [a,b]=await shared();for(const n of[1,2]){a.start(n,'N'+n);a.do_('n'+n,true);a.quit();}await meet(a,b);b.start(2,'New');b.do_('q',true);b.quit();await meet(a,b);
  same([a.slots,b.slots],[['x','n1','q'],['x','n1','q']],'a new game over an old one, with a yes: on both');
  // two for one free slot: the later one comes, the other one waits
  {const[a,b]=two();for(const n of[0,1,2]){a.start(n,'A'+n);a.do_('a'+n,true);a.quit();a.clock+=1e6;}b.online=false;for(const n of[0,1]){b.start(n,'B'+n);b.do_('b'+n,true);b.quit();}await a.calm();b.online=true;await b.calm();
    same(b.slots,['b0','b1','a2'],'one free slot: the latest one comes in');same(b.T.Cloud.waiting.length,2,'the others wait');await meet(a,b);same(a.T.Cloud.waiting.length,2,'and here wait the other phone\'s');
    const w=b.T.Cloud.waiting[0],was=b.slots.slice(),tr=b.T.Cloud.trade(0,w.aid);await b.native();same(await tr,true,'trade');same(b.save(0).name,w.info.name,'the waiting one is here');ok(b.T.Cloud.waiting.some(x=>x.info.name==='B0'),'and the other one waits');
    await b.kill();ok(b.T.Cloud.waiting.some(x=>x.info.name==='B0')&&b.slots[1]===was[1],'also after a start');
    // iCloud forgot it after all (the phone went down before it was written): the copy goes up again
    b.files.kotb3_away=JSON.stringify([{aid:'kept00',trail:'zz.4',at:5,save:JSON.stringify(Object.assign(b.save(1),{aid:'kept00',trail:'zz.4',name:'Kept'}))}]);await b.kill();await b.native();ok(b.kv.adv_kept00,'what was sent to wait goes up again if iCloud lost it');await b.kill();await b.native();const kept=()=>JSON.parse(b.files.kotb3_away||'[]').length;same(kept(),1,'and the copy stays');
    delete b.kv.adv_kept00;b.dirty.clear();b.events.push({why:'server',all:Object.assign({},b.kv)});b.deliver();await b.native();ok(b.kv.adv_kept00,'also when iCloud throws it away later: with its next news it goes up again');
    {const t=b.T.Cloud.trade(2,'kept00');await b.native();same([await t,b.save(2).name],[true,'Kept'],'it comes back');await b.kill();await b.native();same(JSON.parse(b.files.kotb3_away).some(a=>a.aid==='kept00'),false,'and then the copy goes');}
    b.full=true;const n=b.slots.slice(),tr2=b.T.Cloud.trade(1,b.T.Cloud.waiting[0].aid);await b.native();same([await tr2,b.slots],[false,n],'iCloud says no: nothing moves');}
  // sent away to wait, and another phone still has an earlier state of it and plays on from there, with no internet
  for(const w of[0,1]){[a,b]=await shared(()=>w?.9:.1);for(const n of[1,2]){b.start(n,'B'+n);b.do_('q'+n,true);b.quit();}a.online=false;b.play(0);b.do_('b');b.quit();a.play(0);a.do_('a');a.quit();const c=new Phone('C',a.server,Math.random);for(const n of[0,1,2]){c.start(n,'C'+n);c.do_('c'+n,true);c.quit();}await meet(b,c);
    const tr=b.T.Cloud.trade(0,b.T.Cloud.waiting[0].aid);await b.native();same(await tr,true,'sent away');await b.calm();a.online=true;await meet(a,b,c);ok(Object.values(a.server.all).some(v=>/\\"b\\":1/.test(v))&&Object.values(a.server.all).some(v=>/\\"a\\":1/.test(v)),'only in iCloud now, and not written over '+w);}
  // erasing
  [a,b]=await shared();a.T.Save.erase(0);await meet(a,b);same([a.slots,b.slots],[[null,null,null],[null,null,null]],'erased on both');ok(b.said.some(m=>/Erased on another device: Mo/.test(m)),'and says so');
  [a,b]=await shared();a.online=false;a.T.Save.erase(0);await a.calm();same(a.slots[0],null,'erased offline');await a.kill();same(a.slots[0],null,'still erased after a start');a.online=true;await meet(a,b);same([a.slots[0],b.slots[0]],[null,null],'erased offline, gone on both later');
  for(const w of[0,1]){[a,b]=await shared(()=>w?.9:.1);a.online=b.online=false;a.T.Save.erase(0);b.play(0);b.do_('b');b.quit();a.online=b.online=true;await meet(a,b);same([a.slots[0],b.slots[0]],['xb','xb'],'erased here, played there: played wins '+w);}
  [a,b]=await shared();b.play(0);b.walk();a.T.Save.erase(0);await meet(a,b);b.answer=()=>false;await b.tick();same(b.asked[0]&&b.asked[0].title,'ERASE IT HERE TOO?','erased there while playing here: asks');await meet(a,b);b.quit();await meet(a,b);same([a.slots[0],b.slots[0]],['x','x'],'no: it stays and comes back');
  [a,b]=await shared();b.play(0);a.T.Save.erase(0);await meet(a,b);b.answer=()=>true;await b.tick();await settle();same([b.slots[0],b.T.Scenes.stack[0]],[null,'title'],'yes: gone, and to the title');await meet(a,b);same([a.slots[0],b.slots[0]],[null,null],'on both');
  // played there while it is open here
  for(const y of[true,false]){[a,b]=await shared();b.play(0);b.walk();a.play(0);a.do_('a');a.quit();await meet(a,b);same(b.slots,['x',null,null],'never swapped under the thumbs');b.answer=()=>y;await b.tick();same(b.asked.map(q=>q.title),['GO ON FROM THERE?'],'asks once');same(Object.keys(b.T.G.flags).join(''),y?'xa':'x',y?'yes: goes on from there':'no: stays');
    b.do_('b');b.quit();await meet(a,b);same(b.slots.filter(Boolean).sort(),y?['xab']:['xa','xb'],y?'one adventure':'two adventures');same(a.slots.filter(Boolean).sort(),b.slots.filter(Boolean).sort(),'the same on both');}
  {[a,b]=await shared();b.play(0);b.walk();a.play(0);a.do_('a');a.quit();await meet(a,b);b.T.G.flags.fresh=1;b.answer=()=>true;await b.tick();await b.native();await settle();await meet(a,b);b.quit();same(b.slots.filter(Boolean).sort(),['xa','xfresh'],'yes, with something new that was not saved yet: that is kept too');}
  {[a,b]=await shared();b.play(0);a.play(0);a.do_('a');a.quit();b.do_('b');await meet(a,b);b.answer=()=>true;await b.tick();await b.native();await settle();same(b.asked.map(q=>q.title),['WHICH ONE?'],'played on both, one of them right now: asks');same(Object.keys(b.T.G.flags).join(''),'xa','plays the other one');b.quit();same(b.slots.filter(Boolean).sort(),['xa','xb'],'both are here');}
  {[a,b]=await shared();for(const n of[1,2]){b.start(n,'B'+n);b.do_('q'+n,true);b.quit();}a.online=b.online=false;a.play(0);a.do_('a');a.quit();b.play(0);b.do_('b');a.online=b.online=true;await meet(a,b);b.answer=()=>true;await b.tick();for(let i=0;i<6;i++){await b.native();await settle();}same(Object.keys(b.T.G.flags).join(''),'xa','no slot free: the other one takes the place');await meet(a,b);ok(b.T.Cloud.waiting.length>0||a.slots.includes('xb'),'and this one waits in iCloud');await b.kill();await meet(a,b);ok(Object.values(a.server.all).some(v=>/\\"b\\":1/.test(v)),'really');}
  // the same, but the news comes on the title and then somebody opens another adventure, or starts a new one over it: the question is only ever about the one that was played twice
  for(const over of[0,1]){[a,b]=await shared(()=>.1);for(const n of[1,2]){b.start(n,'B'+n);b.do_('q'+n,true);b.quit();}a.online=b.online=false;a.play(0);a.do_('a');a.quit();b.play(0);b.do_('b');b.quit();a.online=b.online=true;await meet(a,b);ok(b.T.Cloud.offer,'played on both, seen on the title');
    if(over)b.start(0,'New');else b.play(1);await b.tick();same(b.asked,[],over?'nothing to ask about a new game':'nothing to ask about another adventure');b.quit();await b.native();if(over){await b.T.Cloud.choose();same(b.asked,[],'nor on the title');}else{b.play(0);await b.tick();same(b.asked.map(q=>[q.title,/^\*Mo\*/.test(q.text)]),[['WHICH ONE?',true]],'it is asked in the right one');}
    await meet(a,b);const all=Object.values(a.server.all).join('');ok(/\\"a\\":1/.test(all)&&(over||/\\"b\\":1/.test(all)),'and nothing is lost');}
  // another Apple Account, and iCloud full
  [a,b]=await shared();a.kv={};a.seen={};a.server=new Server(Math.random);a.events.push({why:'account',all:{}});await a.calm();same(a.slots[0],'x','another account: nothing goes away');a.play(0);a.do_('n');a.quit();await a.calm();same(Object.keys(a.server.all).length,1,'and what is played goes up there');
  [a,b]=await shared();a.kv={};a.seen={};a.server=new Server(Math.random);a.events.push({why:'account',all:{}});await a.calm();a.play(0);a.T.Save.write(0);await a.calm();same(Object.keys(a.server.all).length,0,'missing there and nothing new: stays here');a.T.Save.write(0,true);await a.calm();same(Object.keys(a.server.all).length,1,'saved by hand: goes up all the same');
  [a,b]=await shared();a.full=true;a.play(0);a.do_('f',true);await a.native();ok(/no copy of it yet/.test(a.T.Cloud.where(0)),'iCloud says no: the words are true');a.events.push({why:'full',all:Object.assign({},a.kv)},{why:'full',all:Object.assign({},a.kv)});while(a.events.length)a.deliver();same(a.said.filter(m=>/no room/.test(m)).length,1,'told once');a.full=false;a.events.push({why:'server',all:Object.assign({},a.kv)});a.quit();await meet(a,b);same(b.slots[0],'xf','goes up when there is room again');ok(/a copy goes there too/.test(a.T.Cloud.where(0)),'and says so');
  // a newer version, rubbish, too much
  {[a,b]=await shared();const k=Object.keys(a.kv).find(k=>a.kv[k].includes('Mo')),v=JSON.parse(a.kv[k]),d=JSON.parse(v.save);
    for(const[what,val,text]of[['save',entry(Object.assign({},d,{v:99,flags:{x:1,z:1}}))],['wrapper',entry(d,{v:2})]]){a.kv[k]=val;a.events.push({why:'server',all:Object.assign({},a.kv)});a.deliver();a.play(0);a.do_('w');a.quit();await a.native();same([a.kv[k]===val,a.T.Cloud.newer],[true,true],'a newer '+what+' is never written over');same(a.slots[0].startsWith('x'),true,'and here nothing changes');}
    const junk=['','{','null','[]','5','"x"','{"v":1}','{"v":1,"save":5}','{"v":1,"save":"{}"}','{"v":1,"save":"null"}','{"v":1,"save":"[]"}','{"v":"1","gone":1}','{"v":1,"gone":"yes"}',entry(Object.assign({},d,{party:5})),entry(Object.assign({},d,{party:[null]})),entry(Object.assign({},d,{party:[{id:'constructor'}]})),entry(Object.assign({},d,{flags:null})),entry(Object.assign({},d,{name:{}})),entry(Object.assign({},d,{bag:[]})),entry(Object.assign({},d,{map:'toString'})),entry(Object.assign({},d,{stats:{time:'x'}})),
      JSON.stringify({v:1,at:1,save:JSON.stringify(d).replace('"flags"','"\\u005f_proto__":{"q":1},"flags"')}),entry(Object.assign({},d,{pad:'x'.repeat(400*1024)}))];
    for(const j of junk){const c=new Phone('J',new Server(Math.random),Math.random,{with:{online:false,kv:{adv_junk00:j,adv_:j,'adv_UPPER!':j,other:j}}});await c.calm();same([c.slots,c.kv.adv_junk00===j,c.T.Cloud.waiting.length,c.errors||0],[[null,null,null],true,0,0],'rubbish is left alone: '+j.slice(0,60));}
    // rubbish under the name of an adventure that is here
    a.kv[k]='{rubbish';a.play(0);a.do_('r');a.quit();a.events=[{why:'server',all:Object.assign({},a.kv)}];a.deliver();a.play(0);a.do_('s');a.quit();await a.native();ok(a.flags(0).endsWith('rs'),'rubbish does not touch what is here');
    const odd=new Phone('O',new Server(Math.random),Math.random,{with:{kv:{adv_odd000:entry(Object.assign({},d,{aid:'other0',trail:'!!',savedAt:9e15}))}}});await meet(odd);same([odd.slots,odd.save(0).aid],[['x',null,null],'odd000'],'a save without a trail or a sane time still opens, once');}
  // the switch
  {[a,b]=await shared();a.T.Opts.icloud=false;a.play(0);a.do_('a',true);same(a.T.Cloud.where(0),'It is on this iPhone. iCloud is off in Options.','says where it is');a.quit();b.play(0);b.do_('b');b.quit();const n=a.sent;await meet(a,b);same([a.sent,a.slots],[n,['xa',null,null]],'off: nothing goes up or down');a.T.Opts.icloud=true;a.T.Cloud.look(true);await meet(a,b);same([a.slots.filter(Boolean).sort(),b.slots.filter(Boolean).sort()],[['xa','xb'],['xa','xb']],'on again after both went on: both kept');
    a.T.Opts.icloud=false;a.files.kotb3_opts='{"icloud":false}';const f=a.files.kotb3_sync;await a.kill();a.T.Save.erase(1);await a.native();ok(Object.keys(JSON.parse(a.files.kotb3_sync).base).length>=1&&f,'switched off, the notes about iCloud stay');}
  // a build without iCloud
  {const c=new Phone('C',new Server(Math.random),Math.random,{with:{cloudOn:false}});c.start(0,'Mo');c.do_('x',true);c.quit();await c.native();same([c.sent,c.flags(0),c.T.Cloud.where(0)],[0,'x','It is on this iPhone.'],'no iCloud in this build');await c.kill();same(c.flags(0),'x','kept in files');}
  // names: old saves, and codes
  {const c=new Phone('C',new Server(Math.random),Math.random,{with:{files:{kotb3_slot_1:JSON.stringify(Object.assign({v:3,name:'Old',party:[],flags:{o:1},stats:{},savedAt:5}))}}});await meet(c);const d=c.save(1);ok(/^[a-z0-9]{10}$/.test(d.aid)&&d.trail&&Object.keys(c.server.all).length===1,'an old save gets a name and goes up');
    const code=c.save(1);c.T.Save.put(0,Object.assign({},code));ok(c.save(0).aid!==d.aid,'a code next to the same adventure: a new name');c.T.Save.put(1,Object.assign({},code));same(c.save(1).aid,d.aid,'in its place: the same name');c.T.Save.put(0,Object.assign({},code,{aid:'abcdef0123'}));same(c.save(0).aid,'abcdef0123','from elsewhere: keeps its own');await meet(c);
    same(c.slots,['o','o',null],'two slots, two adventures');}
  {[a,b]=await shared();const old=a.save(0);a.play(0);a.do_('y');a.quit();await meet(a,b);a.T.Save.put(0,old);await meet(a,b);same([a.slots,b.slots],[['x',null,null],['x',null,null]],'a code in place of what came after it: the player said yes, so everywhere');}
  {[a,b]=await shared();b.play(0);b.do_('y');b.quit();await meet(a,b);a.T.Save.put(0,JSON.parse(JSON.stringify(a.save(0))));a.start(0,'Over');a.do_('o',true);a.quit();await meet(a,b);same([a.slots[0],b.slots.filter(Boolean)],['o',['o']],'a new game over an old one: the old one goes everywhere');}
  // while a new game is being set up nothing moves into its slot
  {[a,b]=two();a.start(0,'Mo');a.do_('x',true);a.quit();a.T.Save.write;await a.calm();b.T.App.hold=0;await b.calm();same(b.slots,[null,'x',null],'a slot that is being set up is left alone');}
  // and what the player has said yes to losing stays what it was: what somebody played after it, on another phone, is not part of that
  {[a,b]=await shared();b.play(0);b.do_('y');b.quit();await b.calm();a.T.App.hold=0;await a.calm();same(a.slots,['x',null,null],'a new game over an old one: while a name is being chosen, the old one stays as it was');a.start(0,'New');a.T.App.hold=null;a.do_('n',true);a.quit();await meet(a,b);
    same([a.slots,b.slots.filter(Boolean).sort()],[['n','xy',null],['n','xy']],'what was played on after it is still there, on both');
    [a,b]=await shared();b.play(0);b.do_('y');b.quit();await b.calm();a.T.App.hold=0;await a.calm();a.T.App.hold=null;a.T.Cloud.look();same(a.slots,['xy',null,null],'no new game after all: it comes down');}
  // iCloud throws away what was written just before its first news. Nothing new is played, and it goes up again all the same
  for(const why of['first','server']){const c=new Phone('C',new Server(Math.random),Math.random);c.start(0,'Mo');c.do_('x',true);c.quit();await c.native();c.kv={};c.dirty.clear();c.events.push({why,all:{}});c.deliver();await c.calm();same(Object.keys(c.server.all).length,1,'thrown away by iCloud, '+why+': goes up again');const n=c.sent;await meet(c);same(c.sent,n,'once');}
  // traded away here while another phone still has it in a slot, under its old name: the two don't take turns erasing it and sending it again
  {const[a,b,s]=two(()=>.9);for(const n of[0,1,2]){a.start(n,'K'+n);a.do_('k'+n,true);a.quit();a.clock+=1e6;}await meet(a,b);const c=new Phone('C',s,()=>.9);c.start(0,'K3');c.do_('k3',true);c.quit();await meet(c,a,b);const t=a.T.Cloud.trade(0,a.T.Cloud.waiting[0].aid);await a.native();ok(await t,'a trade with somebody watching');await meet(a,b);const n=a.sent+b.sent;await meet(a,b);await meet(a,b);same(a.sent+b.sent,n,'two phones agree about what was traded');}
  // every trade leaves nothing behind in iCloud, also when another phone has the same adventures, and it gets quiet
  for(const more of[0,1]){const[a,b]=two(()=>.9);for(const n of[0,1,2]){a.start(n,'A'+n);a.do_('a'+n,true);a.quit();a.clock+=1e6;}const c=new Phone('C',a.server,()=>.9);c.online=false;c.start(0,'C0');c.do_('c0',true);c.quit();c.online=true;await meet(...more?[a,b,c]:[c,a]);let most=0;
    for(let i=0;i<25;i++){const w=a.T.Cloud.waiting[0],t=w&&a.T.Cloud.trade(i%3,w.aid);await a.native();if(!ok(await t,'trade '+i))break;a.play(i%3);a.do_('p'+i);a.quit();await meet(...more?[a,b]:[a]);most=Math.max(most,Object.values(a.server.all).filter(v=>JSON.parse(v).save).length);}
    ok(most<=(more?8:4),`25 trades, ${more?'two phones':'one phone'}: ${most} entries in iCloud at most`);const n=a.sent+b.sent;for(let i=0;i<3;i++)await meet(...more?[a,b]:[a]);same(a.sent+b.sent,n,'and then it is quiet');
    const all=Object.values(a.server.all).filter(v=>JSON.parse(v).save).concat(Object.values(a.files)).join('');for(let i=0;i<25;i++)ok(all.includes(`\\"p${i}\\":1`)||all.includes(`"p${i}":1`),'played after trade '+i+': still there');}
  // somebody looks through all that waits, in the slot of the adventure just played, before iCloud has answered once. Then it throws all of that away
  {const s=new Server(()=>.9),[a,b,c]=['A','B','C'].map(n=>new Phone(n,s,()=>.9));for(const p of[a,b,c]){p.online=false;for(const n of[0,1,2]){p.start(n,p.name+n);p.do_(p.name.toLowerCase()+n,true);p.quit();p.clock+=1e6;}p.online=true;}await meet(a,b,c);a.play(0);a.do_('last');a.quit();await a.native();const seen=new Set();
    for(;;){const w=a.T.Cloud.waiting.find(w=>/^[BC]/.test(w.info.name)&&!seen.has(w.info.name));if(!w)break;seen.add(w.info.name);const t=a.T.Cloud.trade(0,w.aid);await a.native();if(!ok(await t,'trade for '+w.info.name))break;}
    a.kv=Object.assign({},s.all);a.dirty.clear();a.events.push({why:'server',all:Object.assign({},a.kv)});await meet(a,b,c);same([seen.size,Object.values(s.all).some(v=>/\\"last\\":1/.test(v))],[6,true],'six trades and iCloud lost them all: the one just played is still there');}
  // erased here after it was traded away and back: it has a new name by now, and it goes on the other phone too, unless somebody played on there
  for(const on of[0,1]){const[a,b,s]=two(()=>.9);for(const n of[0,1,2]){a.start(n,'K'+n);a.do_('k'+n,true);a.quit();a.clock+=1e6;}await meet(a,b);const c=new Phone('C',s,()=>.9);c.start(0,'K3');c.do_('k3',true);c.quit();await meet(c,a,b);
    for(const name of['K3','K0']){const t=a.T.Cloud.trade(0,a.T.Cloud.waiting.find(w=>w.info.name===name).aid);await a.native();ok(await t,'trade for '+name);await meet(a,b);}same(a.slots,['k0','k1','k2'],'away and back');if(on){b.online=false;b.play(0);b.do_('on');b.quit();}a.T.Save.erase(0);await a.calm();b.online=true;await meet(a,b);
    same([[...a.slots,...b.slots].includes('k0'),b.slots.includes('k0on'),b.said.some(m=>/Erased on another device: K0/.test(m))],[false,!!on,!on],on?'played on there: it stays':'gone on both, and says so');}
  // a phone that says no to files
  {const c=new Phone('C',new Server(Math.random),Math.random);c.broken=true;c.start(0,'Mo');c.do_('x');c.do_('y');await c.native();same(c.said.filter(m=>/iPhone may be full/.test(m)).length,1,'could not save: told once');same(await Promise.race([c.T.App.stored(),settle()]),false,'and SAVED! does not come');c.broken=false;c.T.App.wake();await c.native();same(c.files.kotb3_slot_0&&JSON.parse(c.files.kotb3_slot_0).flags,{x:1,y:1},'tried again later');ok(c.T.App.works(),'works again');}
  // killed after every single message
  for(let n=0;n<14;n++){[a,b]=await shared();b.online=false;b.play(0);b.do_('b');b.quit();await b.calm();a.play(0);a.do_('a');a.quit();await a.calm();b.online=true;b.sync();b.deliver();await b.kill(n);await meet(a,b);same([a.slots.filter(Boolean).sort(),b.slots.filter(Boolean).sort()],[['xa','xb'],['xa','xb']],'killed after message '+n+' while sorting out two');
    [a,b]=await shared();a.T.Save.erase(0);await a.kill(n);await meet(a,b);const l=a.slots[0];ok(l===b.slots[0]&&(n<1||l===null),'killed after message '+n+' while erasing: the same on both ('+l+')');}
}

/** Two phones (sometimes three), a few hundred random steps. Every state of an adventure that reached a disk must be in some save in the end, or in one the player agreed to lose. */
async function random(seed,steps=260){
  let q=seed;const rand=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},one=a=>a[Math.floor(rand()*a.length)],server=new Server(rand),played=[],agreed=[],codes=[],log=[];let n=0;
  const set=s=>Object.keys((typeof s==='string'?JSON.parse(s):s).flags),lose=(p,i)=>{const d=p.save(i);if(d)agreed.push(set(d));};
  const P=(seed%4?['A','B']:['A','B','C']).map((name,i)=>new Phone(name,server,rand,{skew:(rand()-.5)*4e11,with:{onSet:(k,v)=>{if(/^kotb3_slot_/.test(k))played.push(set(v));}}}));
  for(const p of P)p.answer=a=>{const y=rand()<.5;log.push(`${p.name} ${a.title} ${y}`);if(y&&a.title==='ERASE IT HERE TOO?')lose(p,p.T.slot);return y;};
  const home=p=>p.T.slot===null,act={
    play(p){if(home(p)){const s=[0,1,2].filter(i=>p.save(i));if(s.length&&!p.play(one(s)))throw new Error('would not open');else if(!s.length)return act.begin(p);}},
    do(p){if(home(p))return act.play(p);p.do_('t'+n++,rand()<.2);},walk(p){if(!home(p))p.walk();},quit(p){if(!home(p))p.quit();},
    async begin(p){if(!home(p))return;const i=one([0,1,2]);lose(p,i);p.T.App.hold=i;if(rand()<.5){await p.native();p.sync();while(p.events.length)p.deliver();await p.native();}p.start(i,'N'+n);p.T.App.hold=null;p.do_('t'+n++);},   // a yes, then iCloud has news while the name is being chosen
    erase(p){const i=one([0,1,2]);if(home(p)&&p.save(i)){lose(p,i);p.T.Save.erase(i);}},
    code(p){const s=[0,1,2].filter(i=>p.save(i));if(s.length)codes.push(p.save(one(s)));},
    paste(p){if(home(p)&&codes.length){const i=one([0,1,2]);lose(p,i);p.T.Save.put(i,JSON.parse(JSON.stringify(one(codes))));}},
    off(p){p.online=false;},on(p){p.online=true;},sync(p){p.sync();},hear(p){if(p.events.length)p.deliver(Math.floor(rand()*p.events.length));},async native(p){await p.native(Math.floor(rand()*6));},async all(p){await p.native();},
    async tick(p){p.now+=rand()*30000;p.clock+=rand()*30000;await p.tick(61);},async sleep(p){p.T.App.native('sleep');if(rand()<.7)await p.native();},wake(p){p.T.App.native('wake');},async kill(p){await p.kill(Math.floor(rand()*5));},
    clock(p){p.clock+=(rand()-.5)*2e10;},full(p){p.full=rand()<.4;},disk(p){p.broken=rand()<.2;},switch(p){p.T.Opts.icloud=rand()<.6;p.T.Store.setItem('kotb3_opts',JSON.stringify(p.T.Opts));if(p.T.Opts.icloud)p.T.Cloud.look(true);},
    async trade(p){const w=p.T.Cloud.waiting,i=one([0,1,2]);if(!home(p)||!w.length||!p.save(i))return;const t=p.T.Cloud.trade(i,one(w).aid);if(rand()<.8)await p.native();else await p.native(2);await settle();},
  },bag=[];for(const[k,w]of Object.entries({play:8,do:26,walk:5,quit:7,begin:2,erase:2,code:2,paste:2,off:3,on:5,sync:12,hear:12,native:8,all:12,tick:10,sleep:3,wake:2,kill:4,clock:1,full:2,disk:1,switch:1,trade:4}))for(let i=0;i<w;i++)bag.push(k);
  for(let i=0;i<steps;i++){const p=one(P),k=one(bag);log.push(p.name+' '+k+' '+JSON.stringify(p.slots));await act[k](p);await settle();}
  for(const p of P){p.online=true;p.full=p.broken=false;p.T.Opts.icloud=true;p.T.App.wake();await p.native();if(!home(p))p.quit();await p.native();}
  await meet(...P);await meet(...P);const count=()=>P.reduce((n,p)=>n+p.sent,0),sent=count();await meet(...P);
  const left=[];for(const p of P)for(const i of[0,1,2]){const v=p.files['kotb3_slot_'+i];if(v)left.push(set(v));}for(const v of Object.values(server.all)){const o=JSON.parse(v);if(o.save)left.push(set(o.save));}
  const inside=(s,all)=>all.some(b=>s.every(x=>b.includes(x))),lost=played.filter(s=>!inside(s,left)&&!inside(s,agreed));
  const why=[];if(lost.length)why.push('lost '+JSON.stringify(lost[lost.length-1]));if(count()!==sent)why.push('never quiet');if(P.some(p=>p.errors))why.push('errors');
  for(const p of P)for(const w of p.T.Cloud.waiting){const h=p.T.Trail.head(p.T.Cloud.read(w.aid).trail);if([0,1,2].some(i=>p.save(i)&&p.T.Trail.has(p.save(i).trail,h)))why.push(p.name+' says an old state is waiting');}
  for(const p of P)for(const i of[0,1,2]){const d=p.save(i);if(!d)continue;const v=server.all['adv_'+d.aid];if(!v||!JSON.parse(v).save||JSON.parse(JSON.parse(v).save).trail!==d.trail)why.push(`${p.name} slot ${i} is not what iCloud has`);}
  return{seed,why,log,cloud:Object.keys(server.all).length,played:played.length,agreed:agreed.length,left:left.length};}

async function many(){section(`   ${RUNS} random runs from seed ${SEED}`);let states=0,most=0,fails=0;const asked={};for(let i=0;i<RUNS;i++){const r=await random(SEED+i);states+=r.played;for(const l of r.log){const t=/^. ([A-Z][A-Z ?]+) (true|false)$/.exec(l);if(t)asked[t[1]]=(asked[t[1]]||0)+1;}most=Math.max(most,r.cloud);if(!ok(!r.why.length,`random run ${r.seed}: ${r.why.join('; ')}`)&&++fails<2&&process.env.LOG)console.log(r.log.join('\n'));}console.log(`       ${states} saved states, all still there or given up with a yes. Most entries in one iCloud: ${most}. Asked: ${Object.entries(asked).map(([k,n])=>n+' x '+k).join(', ')}`);}

// ═════════ the real game with a pretend iPhone behind it ═════════
const TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2'};
/** "Page → app" in docs/APP.md, to the letter: these messages with these fields, and nothing else */
const key=k=>typeof k==='string'&&/^[A-Za-z0-9_]{1,64}$/.test(k),text=most=>v=>typeof v==='string'&&Buffer.byteLength(v)<=most,MB4=4*1024*1024;
const MESSAGES={set:{k:key,v:text(MB4)},del:{k:key},cloudSet:{k:key,v:text(400*1024)},cloudDel:{k:key},buzz:{ms:v=>typeof v==='number'&&isFinite(v)},share:{text:v=>text(MB4)(v)&&v!==''},copy:{text:text(MB4)},paste:{},open:{page:v=>v==='privacy'||v==='help'},ready:{},log:{text:text(MB4)}};
const allowed=m=>{const w=m&&typeof m==='object'&&Object.prototype.hasOwnProperty.call(MESSAGES,m.do)?MESSAGES[m.do]:null;return!!w&&Object.keys(m).length===Object.keys(w).length+1&&Object.keys(w).every(f=>w[f](m[f]));};
/** What Swift does before the page starts: it says what is stored right now, and there is somebody to talk to */
const BRIDGE=id=>`(()=>{if(location.pathname.endsWith('.html')&&!/index/.test(location.pathname))return;const x=new XMLHttpRequest();x.open('GET','/__state/${id}',false);x.send();window.__APP__=JSON.parse(x.responseText);window.webkit={messageHandlers:{app:{postMessage:m=>window.toSwift(m)}}};})()`;
async function pages(){
  const {chromium}=require('playwright'),phones={},SHOTS=process.env.APP_SHOTS;if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
  const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),m=/^\/__state\/(\w+)$/.exec(u);if(m){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify(phones[m[1]].state()));}
    const f=path.join(ROOT,u.endsWith('/')?u+'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${srv.address().port}/`,browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const phoneLike={viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true};
  const tools=(p,o={})=>Object.assign(p,{top:()=>p.evaluate(()=>Scenes.top?Scenes.top.name:''),
    async at(name,ms=9000){await p.waitForFunction(n=>typeof Scenes!=='undefined'&&Scenes.top&&Scenes.top.name===n,name,{timeout:ms}).catch(()=>{});return ok(await p.top()===name,`${o.name||'page'}: should be at '${name}', is at '${await p.top()}'`);},
    async spot(x,y){const b=await p.locator('#c').boundingBox();await p.touchscreen.tap(b.x+x/480*b.width,b.y+y/432*b.height);await p.waitForTimeout(140);},
    /** Tap a button of the game by its name, where the game says it is */
    async hit(id){const b=await p.evaluate(id=>{const b=UI.items.find(b=>b.id===id&&!b.dis);return b&&[b.x+b.w/2,b.y+b.h/2];},id);if(ok(b,`${o.name||'page'}: no button '${id}' on '${await p.top()}'`))await p.spot(...b);},
    async key(b){await p.locator(`[data-btn=${b}]`).tap();await p.waitForTimeout(120);},shot:async n=>{if(SHOTS){await p.waitForTimeout(350);await p.screenshot({path:path.join(SHOTS,n+'.png')});}},
    words:()=>p.evaluate(()=>window.__said.join(' | ')),});
  /** Everything the game writes on the screen, so that the words can be checked too */
  const LISTEN=`addEventListener('DOMContentLoaded',()=>{window.__said=[];const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...a){if(!window.__said.includes(s))window.__said.push(s);if(window.__said.length>400)window.__said.shift();return f.call(this,s,...a);};});window.__sound=[];Object.defineProperty(navigator,'audioSession',{value:{type:'auto'},configurable:true});for(const k of['AudioContext','webkitAudioContext'])if(window[k]){const C=window[k];window[k]=class extends C{constructor(...a){super(...a);this.asked=[];window.__sound.push(this);}resume(){this.asked.push(this.state);return super.resume();}};}`;
  const phone=async(id,o={})=>{const me=phones[id]={id,files:{},kv:{},got:[],say:{share:'done',copy:true,paste:'',open:true},cloudOn:true,no:new Set(),bad:[],...o,state(){return{pretend:true,v:1,version:'1.0',build:'12',store:this.files,cloud:this.cloudOn?this.kv:null};}};
    const ctx=await browser.newContext(phoneLike),p=me.p=tools(await ctx.newPage(),{name:id});p.on('pageerror',e=>me.bad.push(e.message));p.on('console',m=>{if(m.type()==='error')me.bad.push(m.text());});
    await p.exposeFunction('toSwift',m=>{me.got.push(m);if(!allowed(m)){me.bad.push('not in the contract: '+JSON.stringify(m).slice(0,200));return false;}if(me.no.has(m.do))return false;switch(m.do){case'set':me.files[m.k]=m.v;return true;case'del':delete me.files[m.k];return true;case'cloudSet':me.kv[m.k]=m.v;return true;case'cloudDel':delete me.kv[m.k];return true;default:return m.do in me.say?me.say[m.do]:true;}});
    await p.addInitScript(BRIDGE(id));await p.addInitScript(LISTEN);
    me.start=async()=>{await p.goto(url);await p.at('title',30000);};me.tell=(type,data)=>p.evaluate(([t,d])=>App.native(t,d),[type,data]);me.cloud=(why='server')=>me.tell('cloud',{why,all:me.kv});me.count=k=>me.got.filter(m=>m.do===k).length;
    /** From the title to its buttons */me.menu=async()=>{await p.waitForTimeout(350);await p.spot(240,300);await p.waitForTimeout(700);};
    me.slot=n=>me.files['kotb3_slot_'+n]?JSON.parse(me.files['kotb3_slot_'+n]):null;return me;};
  const write=(p,o)=>p.evaluate(o=>JSON.stringify(Object.assign(freshState(),{map:'mosswick',x:28,y:27,quest:'c3',visited:{mosswick:true},bag:{crumbrod:1},had:{crumbrod:1},party:[newBug('stag',12)]},o,{flags:Object.assign({firstCatch:1,chapter:3,plunk_parcel:true,plunk_done:true},o.flags),stats:Object.assign(freshState().stats,{time:o.time||4000})})),o);
  const put=(me,text,o={})=>{const d=JSON.parse(text);me.kv['adv_'+d.aid]=JSON.stringify({v:1,at:d.savedAt,slot:0,save:text,...o});};

  section('3. the real game in a pretend iPhone, and 4. the website');
  const playing=async()=>{const A=await phone('A'),p=A.p;
  // a new phone: iCloud takes a moment
  await A.start();await p.waitForTimeout(500);same(A.count('ready'),1,'says ready once');ok(await p.evaluate(()=>__sound.some(c=>c.state==='running')),'the title song starts without a tap');ok(await p.evaluate(()=>App.on&&Store!==localStorage&&localStorage.length===0),'nothing in the web view\'s own storage');
  await A.menu();await p.hit('load');await p.at('slots');await p.waitForTimeout(300);ok((await p.words()).includes('Looking in your iCloud...'),'an empty Load screen says that it is looking');await p.shot('load_looking');
  await p.evaluate(()=>{Cloud.t0-=8000;__said.length=0;});await p.waitForTimeout(300);ok(!(await p.words()).includes('Looking'),'but not forever');ok((await p.words()).includes('Nothing here yet'),'then it says what it always says');
  const one=await write(p,{name:'ROBIN',aid:'robin00001',trail:'aaaaa.3',savedAt:1.7e12}),two_=await write(p,{name:'WREN',aid:'wren000001',trail:'bbbbb.3',savedAt:1.6e12,time:9000});put(A,one);put(A,two_,{slot:1});await A.cloud('first');await p.waitForTimeout(300);
  ok((await p.words()).includes('ROBIN')&&(await p.words()).includes('WREN'),'the Load screen shows them by itself');ok(/Found in your iCloud: ROBIN and WREN/.test(await p.words()),'and says where they came from');await p.shot('load_found');same([A.slot(0).name,A.slot(1).name],['ROBIN','WREN'],'they are files now');
  await p.key('b');await p.at('title');await p.waitForTimeout(500);await p.shot('title_found');ok(await p.evaluate(()=>UI.items.some(b=>b.id==='continue')),'the title offers to continue');
  // play
  await p.evaluate(()=>{Opts.helpSet=true;saveOpts();});await p.hit('continue');await p.at('world');await p.waitForTimeout(900);const b0=A.count('buzz');await p.key('b');await p.waitForTimeout(200);ok(A.count('buzz')>b0,'a press buzzes');ok(A.got.filter(m=>m.do==='buzz').every(m=>typeof m.ms==='number'),'with a number');
  const b1=A.count('buzz');await p.evaluate(()=>{Input.mode='pad';Input.buzz();Input.mode='touch';Opts.haptics=false;Input.buzz();Opts.haptics=true;});await p.waitForTimeout(60);same(A.count('buzz'),b1,'not with a controller, not when it is off');

  await p.evaluate(()=>{G.flags.slept=1;});const c0=A.count('cloudSet');await A.tell('sleep');ok(A.slot(0).flags.slept===1&&A.count('cloudSet')>c0&&A.kv.adv_robin00001.includes('slept'),'going to sleep: saved and sent, and the answer comes after that');const c1=A.got.length;await A.tell('sleep');same(A.got.length,c1,'hearing of it twice does nothing more');await A.tell('wake');await A.tell('sound');
  // left and opened again: silent at once, and WebKit is asked twice when it comes back, or it keeps the iPhone's sound for itself the next time (see wake() in audio.js)
  const seen=async(hidden,ms)=>{await p.evaluate(h=>{Object.defineProperty(document,'hidden',{value:h,configurable:true});__sound.forEach(c=>c.asked=[]);document.dispatchEvent(new Event('visibilitychange'));},hidden);await p.waitForTimeout(ms);return p.evaluate(()=>{const c=__sound[__sound.length-1];return[c.state,c.currentTime,c.asked];});};
  for(const n of['first','second']){const a=await seen(true,300);await p.waitForTimeout(400);const b=await seen(true,100);same([a[0],a[2],b[0],b[1]],['suspended',[],'suspended',a[1]],`left, the ${n} time: the sound stands still`);
    const c=await seen(false,500);same([c[0],c[1]>a[1],c[2]],['running',true,['suspended','running']],`back, the ${n} time: the sound runs, and was asked for twice`);}
  // so fast that the sound is still waking up or falling asleep
  const flick=async h=>{await p.evaluate(h=>{for(const x of h){Object.defineProperty(document,'hidden',{value:x,configurable:true});document.dispatchEvent(new Event('visibilitychange'));}},h);const look=()=>p.evaluate(()=>{const c=__sound[__sound.length-1];return[c.state,c.currentTime];});await p.waitForTimeout(500);const a=await look();await p.waitForTimeout(300);const b=await look();return[a[0],b[0],b[1]>a[1]];};
  await seen(true,300);same(await flick([false,true]),['suspended','suspended',false],'back and left again at once: silent');await seen(false,400);same(await flick([true,false]),['running','running',true],'left and back at once: the sound runs');
  // the silent switch, and nothing to hear at all: the game asks for another kind of sound, but still sleeps and wakes the same way
  const kinds=[];for(const o of[{onSilent:false},{onSilent:true,music:0,sfx:0},{}]){await p.evaluate(o=>{window.__o=window.__o||{onSilent:Opts.onSilent,music:Opts.music,sfx:Opts.sfx};Object.assign(Opts,__o,o);},o);const a=await seen(true,300),b=await seen(false,500);kinds.push([await p.evaluate(()=>navigator.audioSession.type),a[0],b[0],b[2]]);}
  same(kinds,['ambient','ambient','playback'].map(k=>[k,'suspended','running',['suspended','running']]),'On silent off, both volumes at zero, and as before');await p.evaluate(()=>{delete document.hidden;});
  // saved by hand
  await p.key('start');await p.at('menu');await p.evaluate(()=>{Scenes.top.save();});await p.at('saved');await p.waitForTimeout(700);ok(/If you are signed in to iCloud, a copy/.test(await p.words()),'SAVED! says where it is, and is right for somebody without iCloud too');await p.shot('saved');
  await p.hit('code');await p.at('savecode');await p.waitForTimeout(500);await p.shot('code_copy');const text=await p.locator('#code textarea').inputValue();same(/browser|website|page/i.test(text+await p.locator('#code p').innerText()),false,'no browser in the words');
  const code=await p.evaluate(t=>{const d=Save.decode(t);return d&&d.name;},text);same(code,'ROBIN','the code is the save');
  const B=()=>p.locator('#code button');await B().nth(0).tap();await p.waitForTimeout(150);same([A.got.filter(m=>m.do==='share').length,await B().nth(0).innerText()],[1,'Sent!'],'Send to Notes opens the share sheet');A.say.share='fail';await B().nth(0).tap();await p.waitForTimeout(150);ok(/Tap Copy instead/.test(await p.locator('#code p').innerText()),'says so when it does not');A.say.share='cancel';
  await B().nth(1).tap();await p.waitForTimeout(150);same([A.got.filter(m=>m.do==='copy').pop().text===text,await B().nth(1).innerText()],[true,'Copied!'],'Copy');A.no.add('copy');await B().nth(1).tap();await p.waitForTimeout(150);ok(/Hold your finger/.test(await p.locator('#code p').innerText()),'says what to do when it does not');A.no.clear();await B().nth(2).tap();await p.at('saved');
  await p.evaluate(()=>{Opts.icloud=false;__said.length=0;});await p.waitForTimeout(200);ok(/iCloud is off in/.test(await p.words()),'SAVED! with iCloud off');await p.shot('saved_off');await p.evaluate(()=>{Opts.icloud=true;Cloud.trouble=true;__said.length=0;});await p.waitForTimeout(200);ok(/no copy of/.test(await p.words()),'SAVED! when iCloud took nothing');await p.shot('saved_nocopy');await p.evaluate(()=>{Cloud.trouble=false;});await p.hit('ok');await p.at('menu');
  // could not save
  A.no.add('set');await p.evaluate(()=>{__said.length=0;Scenes.top.save();});await p.waitForTimeout(700);same(await p.top(),'menu','no SAVED! when the file is not there');ok(/Could not save. Your iPhone may be full/.test(await p.words()),'the player is told');await p.shot('full');A.no.clear();await A.tell('wake');await p.waitForTimeout(200);ok(await p.evaluate(()=>App.works()),'and later it works again');await p.evaluate(()=>{Scenes.pop();UI.toasts.length=0;});await p.at('world');
  // the questions. If somebody in the village has something to say first, the question waits for that.
  const asked=async()=>{for(let i=0;i<60&&await p.top()!=='confirm';i++){if(await p.evaluate(()=>Dialog.active||Script.running))await p.key('b');else await p.waitForTimeout(150);}await p.at('confirm');};
  const later=async(o,at)=>{const d=A.slot(0);put(A,JSON.stringify({...d,...o,savedAt:at||d.savedAt+5000,flags:{...d.flags,...o.flags}}));await A.cloud();};
  await p.evaluate(()=>{Opts.helpSet=true;});await later({trail:A.slot(0).trail+' ccccc.4',map:'moss',flags:{far:1},stats:{...A.slot(0).stats,time:30000}});ok(await p.top()==='world'&&!A.slot(0).flags.far,'not under the thumbs');await asked();await p.waitForTimeout(400);await p.shot('ask_there');ok(/GO ON FROM THERE/.test(await p.words()),'asks at a quiet moment');
  await p.key('b');await p.at('world');await p.waitForTimeout(500);await p.shot('ask_kept');const names=[0,1,2].map(n=>A.slot(n)&&[A.slot(n).name,!!A.slot(n).flags.far]);same(names,[['ROBIN',false],['WREN',false],['ROBIN',true]],'no: both are kept');same(await p.evaluate(()=>G.flags.far||0),0,'and this one goes on');
  const me0=await p.evaluate(()=>G.aid);await later({trail:A.slot(0).trail+' ddddd.1',flags:{farther:1}});await asked();await p.waitForTimeout(400);await p.hit('yes');await p.waitForTimeout(1500);await p.at('world');same(await p.evaluate(()=>[G.flags.farther,G.aid,currentSlot]),[1,me0,0],'yes, with a tap: goes on from there');
  await p.waitForTimeout(700);{await p.evaluate(()=>{G.flags.here=1;Save.write();});const d=A.slot(0);d.trail=d.trail.replace(/ \S+$/,' eeeee.2');delete d.flags.here;d.flags.there=1;put(A,JSON.stringify({...d,savedAt:d.savedAt+9000}));await A.cloud();await asked();await p.waitForTimeout(400);await p.shot('ask_which_full');ok(/WHICH ONE/.test(await p.words()),'played on both: asks');
    await p.key('a');await p.waitForTimeout(1800);const g=await p.evaluate(()=>[G.flags.there||0,G.flags.here||0]);ok(g[0]+g[1]===1,'one of them is being played');const all=Object.values(A.kv).join('');ok(/\\"here\\":1/.test(all)&&/\\"there\\":1/.test(all),'both are kept, one of them in iCloud');}
  await p.waitForTimeout(600);{const d=A.slot(await p.evaluate(()=>currentSlot)),k='adv_'+d.aid;A.kv[k]=JSON.stringify({v:1,gone:Date.now(),trail:d.trail});await A.cloud();await asked();await p.waitForTimeout(400);await p.shot('ask_erase');ok(/ERASE IT HERE TOO/.test(await p.words()),'erased on another phone: asks');same(await p.evaluate(()=>UI.focus.confirm),'no','and the safe answer is ready');await p.key('a');await p.at('world');await p.waitForTimeout(400);ok(JSON.parse(A.kv[k]).save,'kept: it goes up again');}
  // back to the title: three slots are taken and one waits
  await p.evaluate(()=>{UI.toasts.length=0;Save.write();Scenes.reset('title',{menu:true});});await p.at('title');await p.waitForTimeout(900);if(await p.top()==='confirm'){await p.shot('title_which');await p.key('b');await p.at('title');}await p.waitForTimeout(400);ok(await p.evaluate(()=>Cloud.waiting.length>0),'one waits');await p.hit('load');await p.at('slots');await p.waitForTimeout(500);await p.shot('load_waiting');ok(/waits? in your/.test(await p.words()),'the Load screen says so');
  {const way=[];for(let i=0;i<4;i++){way.push(await p.evaluate(()=>UI.focus.slots));await p.evaluate(()=>Input.press('down','touch'));await p.waitForTimeout(60);await p.evaluate(()=>Input.release('down'));await p.waitForTimeout(60);}way.push(await p.evaluate(()=>UI.focus.slots));same(way,['slot0','slot1','slot2','more','copy'],'every button can be reached with the d-pad');}
  const w=await p.evaluate(()=>Cloud.waiting.map(w=>w.aid));await p.hit('more');await p.at('slots');await p.waitForTimeout(400);if(w.length>1){await p.shot('pick_waiting');await p.hit('slot0');await p.waitForTimeout(400);}await p.shot('pick_slot');await p.hit('slot1');await p.at('confirm');await p.waitForTimeout(300);await p.shot('ask_trade');await p.hit('yes');await p.at('slots');await p.waitForTimeout(500);await p.shot('load_traded');same([A.slot(1).aid===w[0],Object.values(A.kv).some(v=>v.includes('WREN'))],[true,true],'they have changed places');
  await p.evaluate(()=>{UI.toasts.length=0;});await p.hit('del0');await p.at('confirm');await p.waitForTimeout(300);await p.shot('ask_del');ok(/on your other devices too/.test(await p.evaluate(()=>Scenes.top._args.text)),'the erase question says where else');await p.key('b');await p.at('slots');
  await p.evaluate(()=>{Opts.icloud=false;});await p.hit('del0');await p.at('confirm');await p.waitForTimeout(300);await p.shot('ask_del_off');ok(/gone from this iPhone\. iCloud is off, so nothing changes there\.$/.test(await p.evaluate(()=>Scenes.top._args.text)),'and with iCloud off, that it stays there');await p.key('b');await p.at('slots');await p.evaluate(()=>{Opts.icloud=true;});
  // played on two phones while the title is open, and no slot is free
  await p.evaluate(()=>Scenes.pop(null));await p.at('title');await p.waitForTimeout(700);{const d=A.slot(2);A.files.x=1;put(A,JSON.stringify({...d,trail:d.trail.replace(/\S+$/,'fffff.7'),savedAt:d.savedAt+7,flags:{...d.flags,two:1}}));await A.cloud();await p.at('confirm');await p.waitForTimeout(300);await p.shot('title_which');ok(/WHICH ONE HERE/.test(await p.words()),'the title asks which one to have here');await p.hit('yes');await p.at('title');await p.waitForTimeout(400);same([A.slot(2).flags.two,Object.values(A.kv).filter(v=>v.includes(d.trail)).length>0],[1,true],'the other one is here, and this one waits');}
  // options and about
  await p.waitForTimeout(400);await p.hit('options');await p.at('options');const rows=await p.evaluate(()=>UI.items.length);ok(rows>0,'options');await p.evaluate(()=>UI.select('opts',Scenes.top.row('about'),'options'));await p.waitForTimeout(300);
  await p.shot('options_end');ok(/iCloud/.test(await p.words())&&/About/.test(await p.words()),'iCloud and About are in the options');
  await p.evaluate(()=>{const s=Scenes.top;UI.select('opts',s.row('icloud'),'options');});await p.waitForTimeout(300);await p.shot('options_icloud');await p.key('a');same([await p.evaluate(()=>Opts.icloud),JSON.parse(A.files.kotb3_opts).icloud],[false,false],'the switch');await p.waitForTimeout(200);ok(/stays on this iPhone only/.test(await p.words()),'and what off means');const c2=A.count('cloudSet');await A.cloud();await p.key('a');same(await p.evaluate(()=>Opts.icloud),true,'and on again');
  await p.evaluate(()=>{const s=Scenes.top;UI.select('opts',s.row('about'),'options');});await p.waitForTimeout(200);await p.key('a');await p.at('about');await p.waitForTimeout(300);await p.shot('about');ok(/Version 1.0 \(12\)/.test(await p.words()),'version');await p.hit('privacy');same(A.got.filter(m=>m.do==='open').map(m=>m.page),['privacy'],'privacy opens');await p.key('a');await p.waitForTimeout(100);A.no.add('open');await p.hit('help');await p.waitForTimeout(200);ok(/did not open/.test(await p.words()),'says so when it does not');A.no.clear();await p.key('b');await p.at('options');await p.key('b');await p.at('title');
  // a code comes in
  A.say.paste='';await p.waitForTimeout(300);await p.hit('load');await p.at('slots');await p.waitForTimeout(300);await p.hit('paste');await p.at('savecode');await p.waitForTimeout(500);await p.shot('code_paste');await B().nth(0).tap();await p.waitForTimeout(150);ok(/Nothing came through/.test(await p.locator('#code p').innerText()),'nothing to paste');A.say.paste=text;await B().nth(0).tap();
  if(code){await p.at('slots');await p.waitForTimeout(400);await p.hit('slot1');await p.at('confirm');await p.waitForTimeout(300);await p.shot('ask_over');await p.hit('yes');await p.at('slots');await p.waitForTimeout(500);ok(/Welcome back, ROBIN/.test(await p.words()),'a code comes in');}else await p.evaluate(()=>{Scenes.top.got=null;});
  // killed and started again
  const before=JSON.stringify([0,1,2].map(n=>A.slot(n)&&A.slot(n).aid));await A.start();await A.menu();same(JSON.stringify([0,1,2].map(n=>A.slot(n)&&A.slot(n).aid)),before,'killed and started again: everything is there');same(A.count('ready'),2,'ready again');
  // errors, and when nothing can be drawn any more
  const l0=A.count('log');await p.evaluate(()=>{for(let i=0;i<20;i++)setTimeout(()=>{throw new Error('test '+i);},0);});await p.waitForTimeout(200);same(A.count('log')-l0,5,'errors go to the log, five a minute');const mark=await p.evaluate(()=>{window.__same=1;Scenes.top.draw=()=>{throw new Error('broken picture');};return 1;});await p.waitForTimeout(1900);await p.shot('stuck');ok(mark&&/Tap the screen to start it again/.test(await p.words()),'says what to do');await p.locator('#c').tap();await p.waitForTimeout(600);await p.at('title',30000);same(await p.evaluate(()=>window.__same||0),0,'and a tap starts the game again');A.bad=A.bad.filter(e=>!/test \d|broken picture|Failed to load/.test(e));same(A.bad,[],'no errors of our own');
  await p.context().close();};
  // a save from a newer version, and a build without iCloud
  const others=async()=>{
  const N=await phone('N');N.kv.adv_newer00001=JSON.stringify({v:2,at:1,save:'?'});await N.start();await N.menu();await N.p.hit('load');await N.p.at('slots');await N.p.waitForTimeout(400);await N.p.shot('load_newer');ok(/newer version/.test(await N.p.words()),'told to update');same(N.got.some(m=>m.do==='cloudSet'||m.do==='cloudDel'),false,'and left alone');same(N.bad,[],'no errors');await N.p.context().close();
  const M=await phone('M',{cloudOn:false});await M.start();await M.menu();await M.p.hit('load');await M.p.at('slots');await M.p.waitForTimeout(300);ok(!/iCloud/.test(await M.p.words()),'no iCloud in the build, no word of it');await M.p.key('b');await M.p.at('title');await M.p.waitForTimeout(400);await M.p.hit('options');await M.p.at('options');ok(await M.p.evaluate(()=>Scenes.top.row('icloud')<0),'and no switch');
  // codes that this version can't take in, or not all of it
  const code=o=>M.p.evaluate(o=>'KOTB4.'+Pack.zip(JSON.stringify(Object.assign(freshState(),{name:'CODY',map:'mosswick',x:28,y:27,quest:'c3',party:[newBug('stag',12)],aid:'cody000001',savedAt:5,flags:{firstCatch:1,chapter:3}},o,{party:[newBug('stag',12),...o.party]})))+'.',o),use=async t=>{M.say.paste=t;await M.p.locator('#code button').nth(0).tap();await M.p.waitForTimeout(400);};
  const later=await code({v:await M.p.evaluate(()=>SAVE_V+1),party:[{uid:9,id:'newbeetle',lv:40,moves:['New Move']}]}),odd=await code({map:'constructor',party:['constructor','toString','__proto__'].map(id=>({uid:9,id,lv:9,moves:['constructor']}))});await M.p.key('b');await M.p.at('title');await M.p.waitForTimeout(400);await M.p.hit('load');await M.p.at('slots');await M.p.waitForTimeout(300);await M.p.hit('paste');await M.p.at('savecode');await M.p.waitForTimeout(500);
  await use(later);same([await M.p.top(),M.slot(0)],['savecode',null],'a code from a newer version stays out');ok(/newer version of the game\. Update the game/.test(await M.p.locator('#code p').innerText()),'and the words say why');await M.p.shot('code_newer');
  await use(odd);await M.p.at('slots');await M.p.waitForTimeout(400);same((M.slot(0)||{}).name,'CODY','a code with bugs in it that nobody knows comes in');await M.p.key('b');await M.p.at('title');await M.p.waitForTimeout(500);await M.p.evaluate(()=>{Opts.helpSet=true;});await M.p.hit('continue');await M.p.at('world');same(await M.p.evaluate(()=>[G.party.map(b=>b.id),World.map.id]),[['stag'],'dept'],'without them, and in a place that exists');
  same(M.bad,[],'no errors');await M.p.context().close();

  // a new game on a new phone, while an old one comes in from iCloud
  const S=await phone('S');await S.start();await S.menu();await S.p.hit('new');await S.p.at('hero');await S.p.waitForFunction(()=>Scenes.top.t>33);await S.p.shot('who');await S.p.hit('girl');await S.p.at('guidance');await S.p.waitForFunction(()=>Scenes.top.t>33);await S.p.hit('off');await S.p.at('naming');put(S,await write(S.p,{name:'WREN',aid:'wren000001',trail:'bbbbb.3',savedAt:1.6e12}));await S.cloud('first');await S.p.waitForTimeout(500);await S.p.shot('naming');await S.p.hit('ok');await S.p.at('prologue');for(let i=0;i<120&&await S.p.top()!=='world';i++)await S.p.key('a');await S.p.at('world');await S.p.waitForTimeout(300);
  same([S.slot(0)&&S.slot(0).name,S.slot(1)&&S.slot(1).name,Object.keys(S.kv).length],['ROBIN','WREN',2],'the new game has its slot, the old one comes into the next, and both are in iCloud');ok(/^[a-z0-9]{10}$/.test(S.slot(0).aid)&&S.slot(0).trail,'with a name and a trail');same([S.slot(0).who,S.slot(1).who,Object.values(S.kv).map(t=>JSON.parse(JSON.parse(t).save).who).sort()],['girl','guy',['girl','guy']],'she is the girl, in iCloud too, and the other one is not');same(S.bad,[],'no errors');await S.p.context().close();

  // erasing: the file goes, a mark goes up, and old marks don't pile up in iCloud
  const E=await phone('E');for(let i=0;i<45;i++)E.kv['adv_gone'+String(i).padStart(6,'0')]=JSON.stringify({v:1,gone:1e12+i,trail:'zz'+i+'.1'});await E.start();await E.p.evaluate(()=>{G=freshState();G.name='MOTH';G.party.push(newBug('stag',5));Save.write(1,true);});await E.p.waitForTimeout(200);
  const eid=(E.slot(1)||{}).aid,kept=()=>Object.keys(E.kv).filter(k=>k.startsWith('adv_gone')).length;same([!!eid,!!E.kv['adv_'+eid],kept(),'adv_gone000000' in E.kv],[true,true,40,false],'the oldest marks go, the last forty stay');
  await E.p.evaluate(()=>Save.erase(1));await E.p.waitForTimeout(200);same(['kotb3_slot_1' in E.files,JSON.parse(E.kv['adv_'+eid]||'{}').gone>0],[false,true],'an erased adventure is no file any more, and iCloud knows');same(E.bad,[],'no errors');

  // 4. the website
  const site=async(o={},init)=>{const c=await browser.newContext({...phoneLike,...o}),q=tools(await c.newPage(),{name:'website'});q.bad=[];q.on('pageerror',e=>q.bad.push(e.message));q.on('console',m=>{if(m.type()==='error')q.bad.push(m.text());});await q.addInitScript(LISTEN);if(init)await q.addInitScript(init);return q;};
  for(const[what,address,init]of[['plain','',0],['an address','?app&__APP__=1&pretend=true#kotb:',0],['somebody\'s __APP__ without a phone','','window.__APP__={pretend:true,v:1,store:{},cloud:{}};'],['a message handler without __APP__','','window.webkit={messageHandlers:{app:{postMessage:()=>Promise.resolve(true)}}};']]){const q=await site({},init||undefined);await q.goto(url+address);await q.at('title',30000);
    same(await q.evaluate(()=>[App.on,App.cloud,Cloud.on,'icloud' in Opts,__sound.length]),[false,null,false,false,0],'not the app, and silent until somebody taps: '+what);if(what==='plain'){
      await q.evaluate(()=>{G=freshState();G.name='WEB';G.quest='c3';G.flags.chapter=3;G.map='mosswick';G.x=28;G.y=27;G.party.push(newBug('stag',12));Save.write(0,true);Opts.helpSet=true;saveOpts();});const d=await q.evaluate(()=>JSON.parse(localStorage.kotb3_slot_0));ok(/^[a-z0-9]{10}$/.test(d.aid)&&d.trail===undefined&&await q.evaluate(()=>localStorage.kotb3_sync===undefined),'a save is what it was, with a name');
      await q.evaluate(()=>{localStorage.kotb3_slot_0=JSON.stringify({...JSON.parse(localStorage.kotb3_slot_0),savedAt:Date.now()+1e6});});same(await q.evaluate(()=>[Save.write(0),UI.toasts.map(t=>t.msg)]),[false,['Another tab has a newer save. Please reload.']],'another tab: as before');await q.evaluate(()=>{UI.toasts.length=0;currentSlot=null;Scenes.reset('title',{menu:true});});await q.waitForTimeout(900);
      await q.hit('options');await q.at('options');ok(await q.evaluate(()=>Scenes.top.row('icloud')<0),'no iCloud switch');await q.evaluate(()=>UI.select('opts',Scenes.top.row('about'),'options'));await q.waitForTimeout(200);await q.shot('web_options');await q.key('a');await q.at('about');await q.waitForTimeout(300);await q.shot('web_about');
      const opens=async(f,page,how)=>{const[n]=await Promise.all([q.context().waitForEvent('page',{timeout:4000}).catch(()=>null),f()]);ok(n&&n.url()===url+page,`${how} opens ${page}`);if(n)await n.close();await q.bringToFront();await q.waitForFunction(()=>document.hasFocus()&&!document.hidden);await q.waitForTimeout(150);};   // a press in the very moment the browser comes back from the other page is lost, once in forty; no thumb is that quick
      await opens(()=>q.hit('privacy'),'privacy.html','a tap');await opens(()=>q.hit('help'),'help.html','a tap');await opens(()=>q.key('a'),'help.html','the A button');same(await q.evaluate(()=>document.querySelectorAll('iframe').length),0,'nothing else');}
    same(q.bad,[],'no errors: '+what);await q.context().close();}
  // every kind of save the game writes is one that another phone would take in
  {const q=await site(),P=require('./presets.js');await q.goto(url+'?test');await q.waitForFunction(()=>window.Test&&Test.manual);const no=await q.evaluate(async P=>{const no=[];for(const k in P)if(P[k]&&P[k].party){await Test.start(Object.assign({x:10,y:10},P[k],{crests:Object.keys(CRESTS).slice(0,P[k].crests)}));await Test.run(20);Save.write(0,true);if(Cloud.parse(JSON.stringify({v:1,at:1,slot:0,save:localStorage.kotb3_slot_0}),'abcdef').kind!=='save')no.push(k);}return no;},P);same(no,[],'saves from every chapter are good enough for iCloud');
    const L=require('./savelist.json');same(await q.evaluate(L=>[SAVE_V,...[[Object.keys(BUGS),L.bugs],[Object.keys(MOVES),L.moves]].flatMap(([a,b])=>[a.filter(i=>!b.includes(i)),b.filter(i=>!a.includes(i))])],L),[L.v,[],[],[],[]],'tools/savelist.json has every bug and move of this SAVE_V. New ones: raise SAVE_V first, or an older app throws them out of the save');await q.context().close();}
  // storage that is shut
  {const q=await site({},`Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError');}});`);await q.goto(url);await q.at('title',30000);await q.waitForTimeout(300);await q.spot(240,300);await q.waitForTimeout(700);same(await q.evaluate(()=>[Save.works(),Save.write(0)]),[false,false],'storage that is shut throws as before');await q.hit('new');await q.at('confirm');ok(/THIS BROWSER CANNOT SAVE/.test(await q.words()),'and says so');same(q.bad,[],'no errors');await q.context().close();}
  // from a folder, without a server
  {const q=await site();await q.goto('file://'+path.join(ROOT,'index.html'));await q.at('title',30000);same(await q.evaluate(()=>App.on),false,'file:// is the website');same(q.bad,[],'no errors');await q.context().close();}};
  /** No sound on the phone for a moment, as after a crash: WebKit then makes sound systems without a clock. The game has to start anyway, and the sound has to come when it can */
  const deaf=async()=>{const D=await phone('D'),p=D.p;
    await p.addInitScript(`{const C=window.AudioContext;window.AudioContext=window.webkitAudioContext=class extends C{constructor(...a){super(...a);this.dud=__sound.length<=3;}get sampleRate(){return this.dud?0:super.sampleRate;}get currentTime(){return this.dud?NaN:super.currentTime;}};}`);
    await D.start();for(let i=0;i<100&&!D.count('ready');i++)await p.waitForTimeout(50);await p.waitForTimeout(200);same(D.count('ready'),1,'without sound: the game starts');   // it says so one picture after the title
    await p.waitForFunction(()=>__sound.some(c=>!c.dud&&c.state==='running'),0,{timeout:9000}).catch(()=>{});await p.waitForTimeout(300);
    same(await p.evaluate(()=>[__sound.filter(c=>c.dud).map(c=>c.state),__sound.filter(c=>!c.dud).map(c=>c.state)]),[['closed','closed','closed'],['running']],'without sound: it asks again until there is one, by itself, and leaves none behind');
    await D.menu();await p.hit('new');same(D.bad,[],'without sound: no errors');await p.context().close();};
  /** Closed at the wrong moment: iOS says 'sleep' and may end the app after that. Whatever was going on, it has to be there again, or not to have happened at all */
  const closed=async()=>{const C=await phone('C'),p=C.p,again=async at=>{await C.start();await C.menu();await p.evaluate(()=>{Opts.helpSet=true;});await p.hit('continue');await p.at(at||'world');await p.waitForTimeout(500);};
    await C.start();C.files.kotb3_slot_0=await write(p,{name:'ROBIN',aid:'robin00001',savedAt:1e12,dir:'x',bag:{growjelly:1},had:{growjelly:1},party:[await p.evaluate(()=>newBug('stag',24)),await p.evaluate(()=>newBug('bee',9))]});
    await again();same([await p.evaluate(()=>World.player.dir),C.bad],['down',[]],'a save that looks in a direction nobody knows');
    await p.key('start');await p.at('menu');await p.evaluate(()=>{G.party.reverse();});await p.waitForTimeout(300);await p.key('b');await p.at('world');await p.evaluate(()=>{Script.run(s=>s.say(null,'Hm.'));});await p.waitForTimeout(200);await C.tell('sleep');
    await again();same(await p.evaluate(()=>G.party.map(b=>b.id)),['bee','stag'],'what was changed in the menu is kept, even if the app is closed in a talk right after');
    await p.key('start');await p.at('menu');await p.evaluate(()=>{Scenes.push('party',{item:'growjelly'});});await p.at('party');await p.waitForTimeout(300);await p.hit('c'+await p.evaluate(()=>G.party.findIndex(b=>b.id==='stag')));await p.at('learnmove');await C.tell('sleep');
    await again();same(await p.evaluate(()=>{const b=G.party.find(b=>b.id==='stag');return[b.lv,b.moves.length,G.bag.growjelly];}),[24,4,1],'closed at the question which move to forget: the jelly is still there, so the question comes again');
    {const d=C.slot(0);Object.assign(d,{map:'safaripark',x:30,y:41});Object.assign(d.flags,{saf_on:'safari',saf_go:{cup:'sprout',used:139,net:1},saf_tk:{sprout:0},contest_done:1,c5_open:1,c5_done:1,saf_qual:1});C.files.kotb3_slot_0=JSON.stringify(d);}
    await again();for(let i=0;i<60&&!await p.evaluate(()=>Dialog.active&&Dialog.active.choices);i++)await p.key('a');same(await p.evaluate(()=>[G.flags.saf_tk,Dialog.active&&Dialog.active.choices[0]]),[{sprout:1},'Safari (free ticket)'],'closed on safari before the first bug: the ticket is still good, and offered');
    same(C.bad,[],'closed at the wrong moment: no errors');
    // a move is only swapped by a button that stays down, never by one pressed too often
    await C.start();await p.evaluate(()=>{window.__m='open';Scenes.push('learnmove',{bug:newBug('stag',20),move:'Dig',quiet:true}).then(i=>window.__m=i);});await p.at('learnmove');for(let i=0;i<8;i++)await p.key('a');for(let i=0;i<4;i++)await p.spot(120,220);
    same(await p.evaluate(()=>window.__m),'open','eight quick presses and four taps on a new move: nothing is forgotten');await p.evaluate(()=>Input.press('a','touch'));await p.waitForFunction(()=>window.__m!=='open'||Scenes.top.got!==null,0,{timeout:8000}).catch(()=>{});await p.evaluate(()=>Input.release('a'));await p.waitForFunction(()=>window.__m!=='open',0,{timeout:5000}).catch(()=>{});same(await p.evaluate(()=>window.__m),0,'held down: that one goes');
    // signing with nothing but taps, and the word above A with the phone on its side
    await C.start();await p.evaluate(()=>{window.__r=0;Scenes.push('ch14_sign',{}).then(r=>window.__r=r&&r.sig?r.sig.length:-1);});await p.at('ch14_sign');for(const[x,y]of[[90,240],[90,360],[140,300],[200,260],[230,350],[290,250],[330,350],[390,280],[452,330]]){await p.spot(x,y);await p.waitForTimeout(1000);}await p.waitForFunction(()=>window.__r,0,{timeout:5000}).catch(()=>{});ok(await p.evaluate(()=>window.__r)>5,'the form can be signed with taps');
    for(const[width,height]of[[571,320],[667,375],[844,390]]){await p.setViewportSize({width,height});await p.waitForTimeout(200);same(await p.evaluate(()=>{const L=document.getElementById('alabel'),was=L.textContent,over=[];for(const left of[false,true])for(const t of['Look inside','Put it back','Take a number','Look, 1 coin']){document.body.classList.toggle('lefty',left);L.textContent=t;const g=document.createRange();g.selectNodeContents(L);for(const r of g.getClientRects()){if(r.left<0||r.right>innerWidth||r.top<0)over.push(t+': edge');for(const q of['#c','#ab .b','#mid button']){const o=document.querySelector(q).getBoundingClientRect();if(Math.min(r.right,o.right)-Math.max(r.left,o.left)>1&&Math.min(r.bottom,o.bottom)-Math.max(r.top,o.top)>1&&(q!=='#ab .b'||Math.hypot(Math.max(r.left-(o.left+o.right)/2,0,(o.left+o.right)/2-r.right),Math.max(r.top-(o.top+o.bottom)/2,0,(o.top+o.bottom)/2-r.bottom))<o.width/2-1))over.push(t+': '+q);}}}document.body.classList.remove('lefty');L.textContent=was;return over;}),[],`the word above A is on nothing else at ${width}x${height}`);}
    await p.context().close();};
  /** A real thumb on the glass, picture by picture: the page gets a clock of its own, so that "9 pictures later" is 9 pictures later however busy the computer is. Each of these cost somebody a bug, a turn or a lot of coins */
  const thumbs=async()=>{const ctx=await browser.newContext(phoneLike),p=await ctx.newPage(),bad=[];p.on('pageerror',e=>bad.push(e.message));
    await p.addInitScript(()=>{let q=[],id=0,now=performance.now();performance.now=()=>now;window.requestAnimationFrame=f=>{q.push([++id,f]);return id;};window.cancelAnimationFrame=i=>{q=q.filter(a=>a[0]!==i);};const flush=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0);});
      window.__run=async n=>{for(let i=0;i<n;i++){now+=1000/60+.01;const a=q;q=[];for(const[,f]of a)f(now);await flush();}};window.__until=async(s,max)=>{const f=(0,eval)('('+s+')');for(let i=0;i<max;i++){if(f())return i;await __run(1);}return -1;};});
    await p.goto(url);await p.waitForTimeout(800);const cdp=await ctx.newCDPSession(p),run=n=>p.evaluate(n=>__run(n),n),until=(f,n=600)=>p.evaluate(([s,n])=>__until(s,n),[f.toString(),n]),is=f=>p.evaluate(f),R=await p.locator('#c').boundingBox();
    const at=(x,y)=>({x:R.x+x/480*R.width,y:R.y+y/432*R.height}),touch=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]}),down=(x,y)=>touch('touchStart',at(x,y)),move=(x,y)=>touch('touchMove',at(x,y)),up=()=>touch('touchEnd');
    /** A tap that is 3 pictures long, and the next thing happens `then` pictures after it began */
    const tap=async(q,then=30)=>{await down(...q);await run(3);await up();await run(then-3);},where=id=>p.evaluate(id=>{const b=UI.items.find(b=>b.id===id&&!b.dis);return b&&[b.x+b.w/2,b.y+b.h/2];},id),hit=async(id,then)=>{const q=await where(id);if(ok(q,'thumbs: no button '+id))await tap(q,then);};
    const press=async(b,then=30)=>{const k=await p.locator(`[data-btn=${b}]`).boundingBox();await touch('touchStart',{x:k.x+k.width/2,y:k.y+k.height/2});await run(3);await up();await run(then-3);};
    const start=async(o,f)=>{await p.evaluate(async([o,f])=>{Opts.helpSet=true;Opts.guide='off';Opts.music=Opts.sfx=.7;Test.run=n=>__run(n||1);await Test.start(Object.assign({map:'mosswick',x:28,y:27,flags:{chapter:3,firstCatch:1,gotStarter:1,woke:1,dressed:1},party:[['firefly',22],['monarch',21]]},o));Input.mode='touch';window.__r=null;(0,eval)(f);},[o,f]);await run(40);};
    // the first bug of the game
    for(const wait of[12,40,90]){await start({map:'dept',x:6,y:6,party:[]},`Scenes.push('starter').then(r=>__r=r)`);const other=await where('s2');await hit('s0',44);await hit('yes',wait);await tap(other,5);await tap([240,196],5);await until(()=>__r,300);same(await is(()=>__r),'ambush','the first bug: two others tapped '+wait+' pictures after "That\'s the one"');}
    await start({map:'dept',x:6,y:6,party:[]},`Scenes.push('starter').then(r=>__r=r)`);await hit('s0',44);await hit('s2',44);await hit('yes',10);await until(()=>__r,300);same(await is(()=>__r),'strider','the first bug: before that, another card is another bug');
    // the volume, and the list it is in
    const vol=()=>is(()=>[Opts.music,Opts.sfx,Math.round(UI._lists.opts.s)>40]);await start({},`Scenes.push('options',{})`);{const y=await is(()=>Scenes.top.bars[1][2]+20);await down(300,y);await run(3);for(let i=1;i<=12;i++){await move(300+i%3,y-i*11);await run(1);}await up();await run(30);same(await vol(),[.7,.7,true],'a swipe up over the volume scrolls');}
    await start({},`Scenes.push('options',{})`);{const y=await is(()=>Scenes.top.bars[0][2]+20);await down(410,y);await run(3);for(let i=1;i<=11;i++){await move(410-i*10,y+(i>5?i*8:i%2));await run(1);}await up();await run(20);same(await vol(),[.4,.7,false],'a thumb that slides sideways moves the volume, wherever it wanders then');await tap([404,y]);same(await vol(),[1,.7,false],'a tap on the bar sets it');await tap(await p.evaluate(y=>{const b=UI.items.find(b=>b.id[0]==='-'&&Math.abs(b.y+b.h/2-y)<20);return[b.x+b.w/2,b.y+b.h/2];},y));same((await vol())[0],.9,'and - takes one off');}
    // a battle
    const battle=async o=>{await start({},`Scenes.push('battle',${JSON.stringify(o)}).then(r=>__r=r||{})`);for(let i=0;i<60&&await until(()=>Scenes.top.menu,40)<0;i++)await press('a',6);await run(40);},menu=()=>is(()=>[Scenes.top.name,Scenes.top.menu&&Scenes.top.menu.kind]),wild=gold=>({kind:'wild',bg:'forest',team:[['stag',20,{gold}]]});
    for(const[gap,want]of[[7,'moves'],[16,null],[24,null]]){await battle({name:'X',sprite:'bug:treehopper',team:[['treehopper',18],['treehopper',18]],bg:'sky'});await tap([116,344],gap);await tap([111,353],8);same((await menu())[1]||null,want,'FIGHT, and '+gap+' pictures later the first move');}
    for(const gap of[20,34,50]){await battle(wild(1));await hit('fight',40);const back=await where('back');await tap(back,gap);await tap(back,60);same(await menu(),['battle',gap<30?'cmd':'leave'],'a golden bug, BACK twice in '+gap+' pictures: it is still there');if(gap>30){await tap(back,60);same(await menu(),['battle','cmd'],'and No is where the thumb is');}}
    await battle(wild(1));await hit('run',60);await hit('go',10);ok(await until(()=>__r&&__r.ran,300)>=0,'Yes runs from a golden bug');await battle(wild(0));await hit('run',10);ok(await until(()=>__r&&__r.ran,300)>=0,'from any other bug RUN runs');
    // what is used up
    for(const[what,open]of[['the bag for one bug',`Scenes.push('bag',{bug:G.party[0]})`],['the team',`Scenes.push('party',{item:'growjelly'})`]])for(const gap of[8,14,24]){await start({items:{growjelly:4}},`G.party[0].moves=G.party[0].moves.slice(0,1);`+open);if(await where('tab3'))await hit('tab3',40);const q=await where('use')||await where('c0');for(let i=0;i<4;i++)await tap(q,gap);await run(200);same(await is(()=>G.bag.growjelly),3,what+', four taps every '+gap+' pictures: jellies left');}
    // the shop
    for(const gap of[16,26,32]){await start({map:'shop_moss',x:6,y:5,dir:'up',flags:{chapter:3,dotHi:true,firstCatch:1}},`G.money=3000;World.player.dir='up'`);for(let i=0;i<20;i++)await press('a',gap);same([await is(()=>G.money),await is(()=>G.bag.berry||0)],[3000,0],'A every '+gap+' pictures, from before the hello: nothing is bought');}
    await start({},`Scenes.push('shop',{stock:['berry','honey','silknet'],keeper:'dot'})`);await tap(await where('buy:1'),6);await tap(await where('buy:1'),6);ok(await is(()=>!!Scenes.top.qty),'who comes to buy only has to tap');
    // the hotel
    const order=()=>is(()=>G.box.map(b=>b.id+b.lv).join()),round=async()=>{for(let i=0;i<9;i++){await hit('sort',40);if(await is(()=>Scenes.top.sort)<0)return;}};await start({},`for(let i=0;i<24;i++)G.box.push(newBug(DEX[(i*7)%60],5+(i*13)%40));Scenes.push('hotel',{})`);const was=await order();
    await hit('sort',40);ok(await order()!==was,'the hotel is sorted');await press('b',30);await is(()=>{Scenes.push('hotel',{});});await run(40);await round();same(await order(),was,'sorted by accident and gone out: once round, and everybody is where he was');await hit('sort',40);await hit('g0',34);await hit('g5',34);const mine=await order();same(await is(()=>Scenes.top.sort),-1,'one guest moved by hand: this is an order of its own');await round();same(await order(),mine,'and that one comes back');
    // somebody who says nothing
    await start({},`Script.run(async s=>{await s.say('winks','\\u00a0'.repeat(70),{auto:70});__r=1;})`);same(await is(()=>{const c=document.getElementById('c'),g=c.getContext('2d').getImageData(Math.round(c.width*.6),Math.round(c.height*.86),1,1).data;return[g[0]>220&&g[1]>220,!!Dialog.active];}),[true,true],'a line without a sound has a box');const n=await until(()=>__r,200);ok(n>10&&n<100,'and goes on by itself, after '+n);
    same(bad,[],'thumbs: no errors');await ctx.close();};
  if(process.env.THUMBS){await thumbs();await browser.close();srv.close();return;}
  await Promise.all([playing(),others().then(deaf).then(closed),thumbs()]);
  const got=Object.values(phones).flatMap(p=>p.got),wrong=got.filter(m=>!allowed(m));same(wrong.map(m=>JSON.stringify(m).slice(0,120)),[],'nothing was asked that is not in the contract');
  same(Object.keys(MESSAGES).filter(k=>!got.some(m=>m.do===k)),[],'and everything in the contract was asked at least once');
  await browser.close();srv.close();}

(async()=>{
  if(!process.env.THUMBS){await table();await cases();await many();}
  if(!process.env.NODE_ONLY)await pages();
  section(bad.length?`${bad.length} FAILED, ${good} fine`:`all ${good} checks fine`);process.exit(bad.length?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
