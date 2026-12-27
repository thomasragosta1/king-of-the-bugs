'use strict';
// ─────────────────────────────────────────────────────────────
// app.js — the page's side of the iPhone app. The contract is docs/APP.md; on the website nothing in here does anything.
//   Store   what the whole game uses instead of localStorage. Website: it is localStorage. App: memory, and every write goes to a file
//   App     what only the phone can do: App.on, buzz, share, copy, paste, open, log, ready, and App.native(type,data) for what it tells us
//   Trail   the history of one adventure in a few letters, so that two phones can tell who played on from what
//   Cloud   the player's own iCloud. Cloud.decide() says what to do and touches nothing, Cloud.look() goes and does it
// It is the first file: nothing else of the game exists yet when it runs.
// ─────────────────────────────────────────────────────────────
const App=(()=>{
  const st=window.__APP__||null,hook=window.webkit&&window.webkit.messageHandlers?window.webkit.messageHandlers.app:null;
  const on=location.protocol==='kotb:'||!!(st&&st.pretend===true&&hook);   // pretend: tools/app.js. An address can't bring its own window.__APP__ and message handler
  const mem=Object.assign(Object.create(null),st&&st.store),bad=new Set(),turn={};let open=[],told=false,lines=[],asleep=0;
  /** Everything we ask of the phone. Always answers; false when it didn't work or nobody is there. */
  const send=m=>{try{return Promise.resolve(hook.postMessage(m)).catch(()=>false);}catch(e){return Promise.resolve(false);}};
  /** Send one file to the disk as it is now. A later write of the same file has the last word about whether it got there. */
  function put(k){const my=turn[k]=(turn[k]||0)+1,p=send(k in mem?{do:'set',k,v:mem[k]}:{do:'del',k}).then(r=>{
      open=open.filter(q=>q!==p);if(my!==turn[k])return;
      if(r===true){bad.delete(k);if(!bad.size)told=false;return;}
      bad.add(k);if(!told&&typeof UI!=='undefined'){told=true;A.full();}});
    open.push(p);}
  const A={
    on,version:st&&typeof st.version==='string'?st.version:'',build:st&&typeof st.build==='string'?st.build:'',
    cloud:on&&st&&st.cloud&&typeof st.cloud==='object'?st.cloud:null,
    /** A slot that a new game is about to use: iCloud must not put anything in it meanwhile. */
    hold:null,
    files:{getItem:k=>k in mem?mem[k]:null,
      // without the list of what is stored we must not write: it would go over saves we can't see
      setItem(k,v){if(!st)throw new Error('nobody said what is stored');mem[k]=String(v);put(k);if(typeof SAVE_KEY!=='undefined'&&k.startsWith(SAVE_KEY))Cloud.due=true;},
      removeItem(k){if(!st)throw new Error('nobody said what is stored');if(k in mem){delete mem[k];put(k);}}},
    works:()=>!!st&&!bad.size,
    full(){const msg='Could not save. Your iPhone may be full.';if(!UI.toasts.some(t=>t.msg===msg))UI.toast(msg,{life:300});},
    /** → true once every save written so far really is on the disk. If not, the player hears of it. */
    stored(){return Promise.race([Promise.all(open.slice()).then(()=>![...bad].some(k=>k.startsWith(SAVE_KEY))),new Promise(r=>setTimeout(r,4000,false))]).then(ok=>{if(!ok)this.full();return ok;});},
    send,
    ready(){if(!on||this._up)return;this._up=true;requestAnimationFrame(()=>send({do:'ready'}));},
    /** Nothing can be drawn any more: the next touch or key starts the game again. The saves are files, they don't mind. */
    stuck(){this.ready();if(this._stuck)return;this._stuck=true;for(const ev of['pointerdown','keydown'])window.addEventListener(ev,()=>{if(Main.bad>60)location.reload();},true);},
    log(t){if(on)send({do:'log',text:String(t).slice(0,1000)});},
    /** Errors go to the phone's log, a few a minute at most */
    err(...a){if(!on)return;const now=performance.now();lines=lines.filter(t=>now-t<60000);if(lines.length>=5)return;lines.push(now);
      this.log(a.map(e=>e instanceof Error?e.name+': '+e.message+' '+String(e.stack||'').slice(0,500):String(e)).join(' '));},
    buzz(ms){if(on)send({do:'buzz',ms:Array.isArray(ms)?ms[0]:ms});},
    share:text=>send({do:'share',text}),copy:text=>send({do:'copy',text}).then(r=>r===true),
    paste:()=>send({do:'paste'}).then(t=>typeof t==='string'?t:''),open:page=>send({do:'open',page}).then(r=>r===true),
    /** n random letters and digits */
    id(n){let s='';while(s.length<n)for(const b of crypto.getRandomValues(new Uint8Array(n)))if(b<252&&s.length<n)s+=(b%36).toString(36);return s;},
    /** The slot whose adventure is being played right now, or null. (The title lets go of it.) */
    playing:()=>currentSlot,
    /** After a call iOS needs a moment before it gives the sound back, so ask more than once. */
    sound(){if(on&&typeof Audio2!=='undefined'&&Audio2.wake)for(const t of[0,400,1800])setTimeout(()=>Audio2.wake(),t);},
    /** To the background. The page may hear of it twice, from the phone and from the web view: once is enough. */
    sleep(){const now=performance.now();Input.releaseAll();if(!asleep||now-asleep>1500){asleep=now;if(this.playing()!==null&&World.map)Save.auto();for(const k of bad)put(k);Cloud.look(true);}
      return Promise.race([Promise.all([...open,...Cloud.sent]),new Promise(r=>setTimeout(r,3000))]).then(()=>true);},
    wake(){asleep=0;Input.releaseAll();for(const k of bad)put(k);this.sound();Cloud.look();},
    native(type,data){if(!on)return;try{if(type==='cloud')Cloud.hear(data);else if(type==='sleep')return this.sleep();else if(type==='wake')this.wake();else if(type==='sound')this.sound();}catch(e){this.err(e);}},
  };
  if(on){window.addEventListener('error',e=>A.err(e.error||e.message));window.addEventListener('unhandledrejection',e=>A.err(e.reason));
    const was=console.error;console.error=(...a)=>{was.apply(console,a);A.err(...a);};}
  return A;
})();

const Store=App.on?App.files:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)};

// ── the trail of an adventure ──
// 'k3f9a.12 p0qz1.5': who wrote it, how often. A new name for every sitting (each time a save is opened), one more for every
// save with something new in it. So a point like k3f9a.7 stands for one state of one adventure, and a trail holds every state
// it has come through. Clocks have no say in it, and neither has a phone that was set up from the backup of another one.
const Trail={
  MOST:200,
  ok:t=>typeof t==='string'&&t.length<4000&&/^[a-z0-9]{1,9}\.\d{1,7}( [a-z0-9]{1,9}\.\d{1,7})*$/.test(t),
  /** Where it stands now */
  head:t=>t?t.slice(t.lastIndexOf(' ')+1):'',
  has(t,point){if(!t||!point)return false;const i=point.indexOf('.')+1,who=point.slice(0,i),n=+point.slice(i);return t.split(' ').some(q=>q.startsWith(who)&&+q.slice(i)>=n);},
  grow(t,who){const a=t?t.split(' '):[],l=a[a.length-1]||'';if(l.startsWith(who+'.'))a[a.length-1]=who+'.'+(+l.slice(who.length+1)+1);else a.push(who+'.1');return a.slice(-this.MOST).join(' ');},
  /** For a save that takes the place of another one and knows better than both */
  join(a,b){const m=new Map();for(const q of[a,b].filter(Boolean).join(' ').split(' ').filter(Boolean)){const i=q.indexOf('.'),k=q.slice(0,i),n=+q.slice(i+1);m.set(k,Math.max(n,m.get(k)||0));}return[...m].map(([k,n])=>k+'.'+n).join(' ');},
};

// ── iCloud ──
const Cloud={
  KEY:'kotb3_sync',AWAY:'kotb3_away',ID:/^[a-z0-9]{6,20}$/,MOST:400*1024,PAUSE:20000,
  all:App.cloud&&Object.assign(Object.create(null),App.cloud),   // the whole iCloud store as we know it, or null: this build has none
  base:{},gone:{},      // adventure → the point both sides last agreed on, and → the trail of one that was erased here. Kept in KEY
  due:false,next:0,sent:[],flying:{},cache:{},local:{},last:0,sit:'',mark:'',
  news:0,               // goes up when slots change by themselves. The title and the Load screen watch it
  waiting:[],newer:false,left:{},trouble:false,full:false,heard:false,offer:null,asking:false,still:0,n:0,t0:0,
  get on(){return !!this.all&&Opts.icloud!==false;},

  /** What to do with one adventure. Nothing but thinking, so that every case can be tried out.
   *  mine: {trail,at} what is in a slot here, {erased:trail} what was erased here, or null · theirs: {kind:'none'|'save'|'gone'|'newer'|'bad',trail,at}
   *  base: the point this phone and iCloud last agreed on · playing: it is being played right now
   *  → none · same · up · down · both (played on two phones) · in (not here yet) · erase · gone (say again that it is erased) · ask · askErase · leave */
  decide(mine,theirs,base,playing){
    const k=theirs.kind,at=Trail.head(theirs.trail);if(k==='newer'||k==='bad')return'leave';
    if(!mine||mine.erased!==undefined)return k!=='save'?'none':mine&&Trail.has(mine.erased,at)?'gone':'in';
    const here=Trail.head(mine.trail);if(k==='none')return base===here?'none':'up';
    const knowsUs=Trail.has(theirs.trail,here);if(k==='gone')return!knowsUs?'up':playing?'askErase':'erase';
    const known=Trail.has(mine.trail,at);if(knowsUs&&known)return mine.at>theirs.at?'up':mine.at<theirs.at&&!playing?'down':'same';   // only walked about since
    return knowsUs?playing?'ask':'down':known?'up':'both';},

  // ── reading ──
  bytes:s=>s.length>400*1024?s.length:new TextEncoder().encode(s).length,
  /** Is this a save the game can open and draw? It is treated as something a stranger wrote. */
  sane(d){const f=freshState(),kind=v=>v===null?'null':Array.isArray(v)?'array':typeof v,word=v=>typeof v==='string'&&!(v in {}),bugs=a=>a===undefined||a.every(b=>b&&typeof b==='object'&&word(b.id));
    if(kind(d)!=='object'||JSON.stringify(d).includes('"__proto__"'))return false;   // written out again, because in the text it could be spelled with escapes
    for(const k in f){const v=d[k],a=kind(v),b=kind(f[k]);if(v===undefined||a===b||(a==='null'&&b==='number')||(k==='quest'&&word(v))||(k==='rest'&&a==='object'))continue;return false;}
    return typeof d.name==='string'&&d.name.length<=40&&Array.isArray(d.party)&&!!d.flags&&bugs(d.party)&&bugs(d.box)&&(d.map===undefined||word(d.map))&&Object.values(d.gear||{}).every(v=>typeof v!=='string'||word(v))&&(!d.stats||typeof d.stats.time==='number'||d.stats.time===undefined);},
  /** What iCloud has of an adventure: {kind,trail} and for a save also {at,slot,text,d} */
  read(aid){const s=this.all?this.all['adv_'+aid]:undefined;if(s===undefined)return{kind:'none',trail:''};const c=this.cache[aid];if(c&&c.s===s)return c.r;
    const r=this.parse(s,aid);if(r.kind==='bad')App.log('iCloud: adv_'+aid+' is not readable, '+String(s).length+' long');this.cache[aid]={s,r};return r;},
  parse(s,aid){const no={kind:'bad',trail:''},later={kind:'newer',trail:''},trail=t=>Trail.ok(t)?t:'';try{
    if(typeof s!=='string'||this.bytes(s)>this.MOST)return no;const o=JSON.parse(s);if(!o||typeof o!=='object')return no;if(o.v>1)return later;if(o.v!==1)return no;
    if(o.gone!==undefined)return typeof o.gone==='number'?{kind:'gone',trail:trail(o.trail),at:o.gone}:no;
    const d=JSON.parse(o.save);if(!d||typeof d!=='object')return no;if(d.v>SAVE_V)return later;if(!this.sane(d))return no;
    const at=this.when(d.savedAt),fits=d.aid===aid&&d.savedAt===at&&Trail.ok(d.trail);if(!fits){d.aid=aid;d.savedAt=at;if(!Trail.ok(d.trail))d.trail=this.kin(o.save).slice(0,9)+'.1';}   // no trail: one that every phone makes up the same
    return{kind:'save',trail:d.trail,at,slot:o.slot,text:fits?o.save:JSON.stringify(d),d};}catch(e){return no;}},
  when:t=>typeof t==='number'&&t>0?Math.min(t,4e12):0,
  /** What is in slot n: {n,aid,trail,at,text,name}, or null */
  mine(n){const s=Store.getItem(SAVE_KEY+n);if(!s)return null;const c=this.local[n];if(c&&c.text===s)return c;
    try{const d=JSON.parse(s);if(!d||typeof d!=='object')return null;return this.local[n]={n,aid:this.ID.test(d.aid)?d.aid:'',trail:Trail.ok(d.trail)?d.trail:'',at:this.when(d.savedAt),text:s,name:this.name(d)};}catch(e){return null;}},
  slots:()=>[...Array(SLOTS).keys()],
  name:d=>String(d.name||'???').replace(/[*~^{}\n]/g,'').slice(0,12),

  // ── what every save in the app gets, called from state.js ──
  /** Everything in a game that counts as playing on. Where you stand and what every step changes don't: walking about on one phone
   *  must not turn one adventure into two. That part goes with `at`, and the later one has it. */
  mask(g){const o=Object.assign({},g,{stats:Object.assign({},g.stats,{time:0,steps:0}),hatching:(g.hatching||[]).map(h=>Object.assign({},h,{steps:0}))});
    for(const k of['aid','trail','savedAt','map','x','y','dir','repel','lure','read','rest'])delete o[k];return JSON.stringify(o);},
  /** A time that never runs backwards, whatever this phone's clock or another one's says: Continue means the game you played last */
  clock(){return this.last=Math.max(Date.now(),this.last+1);},
  /** The game was just opened */
  sat(g){if(Fish.log)Fish.log();   // it fills in what an older save doesn't have yet, and that is not playing
    this.sit='';this.mark=this.mask(g);},
  /** The game is about to be written into slot n. sure: the player has agreed to lose whatever else is in it. */
  stamp(n,g,sure){this.begin();const m=this.mine(n);if(sure){delete this.base[g.aid];if(m&&m.aid&&m.aid!==g.aid)this.forget(n);}   // saved by hand: it goes up even if nothing is new
    const k=this.mask(g);if(!g.trail)this.sit='';if(k!==this.mark||!g.trail){g.trail=Trail.grow(g.trail,this.sit||(this.sit=App.id(5)));this.mark=k;}
    g.savedAt=this.clock();},
  /** A save from a code is about to go into slot n. Beside the same adventure it becomes one of its own; in its place it is the same one, gone on. */
  bring(n,d){if(!this.ID.test(d.aid)||this.slots().some(i=>i!==n&&(this.mine(i)||{}).aid===d.aid)){d.aid=App.id(10);delete d.trail;}if(!App.on)return;
    this.begin();const m=this.mine(n);if(m&&m.aid&&m.aid!==d.aid)this.forget(n);if(!Trail.ok(d.trail))d.trail='';if(m&&m.aid===d.aid)d.trail=Trail.join(d.trail,m.trail);
    d.trail=Trail.grow(d.trail,App.id(5));d.savedAt=this.clock();delete this.gone[d.aid];},
  /** The player lets go of the adventure in slot n for good, so it goes on the other phones too. Only what we know of: if somebody played on, that stays. */
  forget(n){const m=App.on?this.mine(n):null;if(!m||!m.aid)return;this.begin();delete this.base[m.aid];
    if(this.on){const t=this.read(m.aid);if(t.kind==='none'||t.kind==='gone'||(t.kind==='save'&&Trail.has(m.trail,Trail.head(t.trail)))){this.gone[m.aid]=m.trail;this.bury(m.aid);}}this.keep();},

  // ── doing ──
  /** Look at everything and put right what can be put right. now: send at once, don't wait for the next twenty seconds. */
  look(now){if(!this.on||this.busy)return;this.busy=true;try{this._look(now);}catch(e){App.err(e);}finally{this.busy=false;}},
  /** The first time anything happens: what we wrote down the last time the app ran */
  begin(){if(this.t0)return;this.t0=performance.now();this.heard=!!this.all&&Object.keys(this.all).length>0;this.last=Math.max(...this.slots().map(n=>(this.mine(n)||{at:0}).at));this.remember();},
  _look(now){this.begin();if(!this.sure)this.recall();
    const play=App.playing(),go=now||performance.now()>=this.next,was=this.news,came=[],went=[];this.due=false;this.left={};this.adopt(play);
    const dead=Object.keys(this.all).filter(k=>k.startsWith('adv_')).map(k=>this.read(k.slice(4))).filter(t=>t.kind==='gone').map(t=>t.trail);
    for(let n=0,again=0;n<SLOTS;n++){const m=this.mine(n);if(!m)continue;const busy=n===play||n===App.hold;   // a new game is about to go there: what the player said yes to losing stays as it was, and what came after it stays in iCloud
      let what=this.decide(m,this.read(m.aid),this.base[m.aid],busy);
      if(!busy&&/same|none|up/.test(what)&&dead.some(t=>Trail.has(t,Trail.head(m.trail))))what='erase';   // it was traded on another phone, so it has a new name there, and then erased
      if(what==='same'){if(!this.flying['adv_'+m.aid])this.agree(m.aid,Trail.head(m.trail));}   // not before iCloud has said yes to it
      else if(what==='up'){if(go)this.up(n);else this.due=true;}
      else if(what==='down'){this.take(n,m.aid);this.news++;}
      else if(what==='erase'){Store.removeItem(SAVE_KEY+n);delete this.base[m.aid];went.push(m.name);this.news++;}
      else if(what==='both'&&again++<9){this.part(m,play);this.news++;n--;}     // ours has a new name now: look at it again
      else if(what==='leave')this.left[n]=true;}
    // and now what is only in iCloud
    const here=this.slots().map(n=>this.mine(n)).filter(Boolean),marks=[],over=Object.values(this.gone);let rest=[];this.newer=false;
    for(const k in this.all){const aid=k.startsWith('adv_')?k.slice(4):'';if(!this.ID.test(aid))continue;const t=this.read(aid);
      if(t.kind==='newer')this.newer=true;if(t.kind==='gone'){marks.push({k,at:t.at});over.push(t.trail);}
      if(t.kind!=='save'||here.some(m=>m.aid===aid))continue;
      const what=this.decide(this.gone[aid]===undefined?null:{erased:this.gone[aid]},t);
      if(what==='gone'){if(go)this.bury(aid);else this.due=true;}else if(what==='in')rest.push({aid,t,head:Trail.head(t.trail)});}
    // an earlier state of an adventure that is here (or was erased) under another name is nothing new
    rest=rest.filter(r=>!here.some(m=>Trail.has(m.trail,r.head))&&!over.some(t=>Trail.has(t,r.head))&&!rest.some(q=>q!==r&&Trail.has(q.t.trail,r.head)&&(!Trail.has(r.t.trail,q.head)||q.aid<r.aid)));
    rest.sort((a,b)=>b.t.at-a.t.at);const kept=this.waiting.length;this.waiting=[];
    for(const r of rest){const free=this.slots().filter(n=>n!==play&&n!==App.hold&&!Save.info(n)),
        older=this.slots().find(n=>n!==play&&n!==App.hold&&this.mine(n)&&Trail.has(r.t.trail,Trail.head(this.mine(n).trail))),   // the same one under another name, not so far along
        n=older!==undefined?older:free.includes(r.t.slot)?r.t.slot:free[0];
      if(n===undefined){this.waiting.push({aid:r.aid,info:Save.card(r.t.d)});continue;}
      this.take(n,r.aid);if(older===undefined&&(!this.offer||this.offer.aid!==r.aid))came.push(this.name(r.t.d));this.news++;}
    if(kept!==this.waiting.length)this.news++;
    // the marks of erased adventures don't pile up forever
    marks.sort((a,b)=>a.at-b.at).slice(0,-40).forEach(({k})=>{delete this.all[k];App.send({do:'cloudDel',k});});
    this.keep();
    if(this.offer){const w=this.waiting.some(w=>w.aid===this.offer.aid),n=this.slots().find(n=>(this.mine(n)||{}).aid===this.offer.aid);if(!w&&n===undefined)this.offer=null;
      else if(!w&&play===null){this.offer=null;UI.toast(`${this.mine(n).name} was played on two devices. Both are kept.`,{life:300});}}
    if(play===null&&this.news!==was){const all=a=>a.slice(0,-1).join(', ')+(a.length>1?' and ':'')+a[a.length-1];
      if(came.length)UI.toast(`Found in your iCloud: ${all(came)}`,{life:240});if(went.length)UI.toast(`Erased on another device: ${all(went)}`,{life:240});}},
  /** Saves that never had a name or a trail get one, and no two slots share a name. */
  adopt(play){const names=new Set();for(const n of this.slots()){const m=this.mine(n);if(!m)continue;if(m.aid&&m.trail&&!names.has(m.aid)){names.add(m.aid);continue;}
      const d=JSON.parse(m.text);if(!m.aid||names.has(m.aid)){d.aid=App.id(10);d.trail='';}if(!Trail.ok(d.trail))d.trail=Trail.grow('',App.id(5));names.add(d.aid);
      if(n===play){G.aid=d.aid;G.trail=d.trail;this.sit=this.mark='';}Store.setItem(SAVE_KEY+n,JSON.stringify(d));}},
  /** Played on two phones: ours becomes an adventure of its own and stays where it is, and theirs keeps the name. The new name comes from
   *  where ours stood, so every phone that sorts out the same two saves gets the same answer, and they don't multiply. */
  part(m,play){this.rename(m,play);this.offer={aid:m.aid,n:m.n,ours:this.mine(m.n).aid};},
  rename(m,play){const d=JSON.parse(m.text);let aid=this.kin(m.aid+' '+Trail.head(m.trail));if(this.slots().some(n=>(this.mine(n)||{}).aid===aid))aid=App.id(10);
    d.aid=aid;if(m.n===play)G.aid=aid;Store.setItem(SAVE_KEY+m.n,JSON.stringify(d));delete this.base[m.aid];},
  kin(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
    a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return('0000000'+(a>>>0).toString(36)).slice(-7)+('0000000'+(b>>>0).toString(36)).slice(-7);},
  /** iCloud's save into slot n */
  take(n,aid){const t=this.read(aid);Store.setItem(SAVE_KEY+n,t.text);this.last=Math.max(this.last,t.at);delete this.gone[aid];this.agree(aid,Trail.head(t.trail));},
  /** Slot n into iCloud → did it get there? */
  up(n){const m=this.mine(n),k='adv_'+m.aid,v=JSON.stringify({v:1,at:m.at,slot:n,save:m.text});
    return this.put(k,v).then(ok=>{if(ok&&this.all[k]===v){this.agree(m.aid,Trail.head(m.trail));this.keep();}return ok;});},
  bury(aid){return this.put('adv_'+aid,JSON.stringify({v:1,gone:Date.now(),trail:this.gone[aid]}));},
  /** We count on it at once and take it back if the phone says no */
  put(k,v){const was=this.all[k],fits=this.bytes(v)<=this.MOST;this.next=performance.now()+this.PAUSE;this.all[k]=v;const no=this.flying[k]=(this.flying[k]||0)+1;
    const p=(fits?App.send({do:'cloudSet',k,v}):Promise.resolve(false)).then(r=>{this.sent=this.sent.filter(q=>q!==p);if(this.flying[k]===no)delete this.flying[k];this.trouble=r!==true;
      if(r!==true){if(this.all[k]===v){if(was===undefined)delete this.all[k];else this.all[k]=was;}this.due=true;this.next=performance.now()+3*this.PAUSE;}return r===true;});this.sent.push(p);return p;},
  agree(aid,point){this.base[aid]=point;},
  remember(){try{const o=JSON.parse(Store.getItem(this.KEY))||{};for(const k of['base','gone'])for(const id in o[k]||{})if(this.ID.test(id)&&typeof o[k][id]==='string')this[k][id]=o[k][id];}catch(e){}},
  keep(){const here=this.slots().map(n=>(this.mine(n)||{}).aid);for(const id in this.base)if(!here.includes(id)&&!('adv_'+id in this.all))delete this.base[id];
    for(const id of Object.keys(this.gone).slice(0,-30))delete this.gone[id];const s=JSON.stringify({v:1,base:this.base,gone:this.gone});if(s!==Store.getItem(this.KEY))Store.setItem(this.KEY,s);},
  /** The phone says iCloud has changed. `all` is the whole of it again. */
  hear(o){if(!this.all||!o||!o.all||typeof o.all!=='object')return;const all=Object.create(null);for(const k in o.all)if(typeof o.all[k]==='string')all[k]=o.all[k];this.all=all;this.heard=true;
    if(o.why==='account')this.gone={};     // what was erased for one Apple Account says nothing about another one
    if(o.why==='first'||o.why==='server'){this.sure=false;for(const id in this.base)if(!('adv_'+id in all)&&!this.flying['adv_'+id])delete this.base[id];}   // sent, but iCloud doesn't have it: it may throw away what was written just before its news came. So it goes up again
    const full=o.why==='full';if(full&&!this.full&&this.on)UI.toast('Your iCloud has no room. Your game is safe on this iPhone.',{life:300});this.full=full;this.look();},
  /** A new phone: the first download takes a few seconds. True only while there is something to hope for. */
  looking(){return this.on&&!this.heard&&(!this.t0||performance.now()-this.t0<8000)&&!Save.any();},
  /** One true line about where a save is. The phone doesn't tell us whether anybody is signed in to iCloud, so the line has to be true either way. */
  where(n){if(!this.all)return'It is on this iPhone.';if(!this.on)return'It is on this iPhone. iCloud is off in Options.';const m=this.mine(n);
    return!this.trouble&&!this.full&&m&&this.decide(m,this.read(m.aid))==='same'?'It is on this iPhone. If you are signed in to iCloud, a copy goes there too.':'It is on this iPhone. Your iCloud has no copy of it yet.';},
  /** Which adventure is in slot n, and how far along? A question on the screen is about this and nothing else. */
  tag(n){const m=App.on?this.mine(n):null;return m?m.aid+' '+Trail.head(m.trail):'';},

  // ── asking ──
  /** Once for every step of the game */
  tick(){if(!this.on||++this.n%15)return;if(this.due&&performance.now()>=this.next)this.look();
    this.still=this.quiet()?this.still+1:0;if(this.still>2&&!this.asking)this.ask();},
  /** Standing about in the world, with nobody talking and nothing held down */
  quiet(){return Scenes.is('world')&&App.playing()!==null&&!Script.running&&!Dialog.active&&!(World.lock>0)&&!Fish.now&&!Fx.tw&&!Fx.cover&&!Fx.card&&!!World.player&&!World.player.moving&&!World.path&&!Input.order.length&&!Input.hold;},
  at:s=>`*${FishLog.name(s.map)}*, ${MenuKit.clock(s.time)}`,
  two(name,there,here){return`*${name}* was also played on another device.\nThere: ${this.at(there)}\nHere: ${this.at(here)}\n`;},
  async ask(){const n=App.playing(),m=this.mine(n);if(!m)return;const look=()=>{const q=this.mine(n);return q&&q.aid===m.aid?this.decide(q,this.read(m.aid),this.base[m.aid],true):'';},what=look(),offer=this.offer&&this.offer.ours===m.aid?this.offer:null;   // the question is about the one being played, or it waits
    if(what!=='ask'&&what!=='askErase'&&!offer)return;const here={map:World.map.id,time:G.stats.time},put=(title,text,yes,no,danger)=>Scenes.push('confirm',{title,text,yes,no,danger});this.asking=true;
    try{
      if(what==='askErase'){const y=await put('ERASE IT HERE TOO?',`You erased *${m.name}* on another device. It is still here, because you were playing.`,'Erase it','Keep it',true);if(look()!==what)return;
        if(y){currentSlot=null;Store.removeItem(SAVE_KEY+n);delete this.base[m.aid];this.keep();await Fx.to(1,18);Scenes.reset('title',{menu:true});Fx.to(0,18);}
        else{this.mark='';Save.write(n);this.look(true);}return;}
      if(what==='ask'){const y=await put('GO ON FROM THERE?',this.two(m.name,Save.card(this.read(m.aid).d),here)+'The one there is further along.','Go there','Stay here');if(look()!==what)return;
        if(y&&this.mask(G)===this.mark){currentSlot=null;this.take(n,m.aid);this.keep();App.play(n);return;}   // nothing happened here since: it is all in the other one
        this.mark='';Save.write(n);this.look(true);         // from here on they are two adventures
        if(y&&this.offer)await this.move(this.offer.aid);else if(this.offer){UI.toast(this.waiting.some(w=>w.aid===this.offer.aid)?'Both are kept. The other one waits in your iCloud.':'Both are kept. The other one is on the Load screen.',{life:240});}
        this.offer=null;return;}
      const s=this.info(offer.aid);if(!s){this.offer=null;return;}
      const y=await put('WHICH ONE?',this.two(m.name,s,here)+'Both are kept. Which one do you want to play?','That one','This one');this.offer=null;if(y)await this.move(offer.aid);
    }finally{this.asking=false;this.still=0;}},
  /** Save.card() of an adventure that is in a slot or waits in iCloud */
  info(aid){const n=this.slots().find(n=>(this.mine(n)||{}).aid===aid),w=this.waiting.find(w=>w.aid===aid);return n===undefined?w&&w.info:Save.info(n);},
  /** Leave the game being played, safely kept, and go on in another one */
  async move(aid){const n=App.playing();Save.write(n);let s=this.slots().find(i=>(this.mine(i)||{}).aid===aid);
    if(s===undefined){if(!await this.trade(n,aid)){UI.toast('That did not work. Nothing has changed.',{life:240});return;}s=n;}currentSlot=null;App.play(s);},
  /** The title asks when no slot was free for the second one */
  async choose(){const o=this.offer;this.offer=null;const s=o&&this.waiting.find(w=>w.aid===o.aid),h=o&&Save.info(o.n);if(!s||!h||this.mine(o.n).aid!==o.ours)return;
    if(await Scenes.push('confirm',{title:'WHICH ONE HERE?',text:this.two(this.name(h),s.info,h)+'No slot is free, so one of them has to wait in your iCloud.',yes:'The other',no:'This one'}))await this.swap(o.n,o.aid);},
  async swap(n,aid){const ok=await this.trade(n,aid);UI.toast(ok?`${(this.mine(n)||{}).name} is in slot ${n+1} now.`:'That did not work. Nothing has changed.',{life:240});return ok;},
  /** Slot n goes to wait in iCloud and `aid` comes out of it. Nothing leaves the slot before iCloud has it, and it gets a name that no other
   *  phone writes to, because from now on iCloud holds the only one. A copy stays here for the day iCloud has lost it, see recall(). */
  async trade(n,aid){let m=this.mine(n);if(!m||!this.on)return false;this.rename(m,App.playing());m=this.mine(n);if(!await this.up(n))return false;
    const q=this.mine(n);if(!q||q.text!==m.text||this.read(aid).kind!=='save'||!this.on)return false;
    Store.setItem(this.AWAY,JSON.stringify([...this.away().filter(a=>a.aid!==m.aid&&!Trail.has(m.trail,Trail.head(a.trail))),{aid:m.aid,trail:m.trail,at:m.at,save:m.text}].slice(-8)));   // eight, because somebody may look through all that waits before iCloud has answered once
    if(App.playing()===n)currentSlot=null;this.take(n,aid);this.tidy(m);this.news++;this.keep();this.look();return true;},
  /** Every trade gives an adventure a new name, and what iCloud has under the old one is an earlier state of it. Without this iCloud is full after
   *  enough trades. Never in look(): a phone that still has it in a slot sends it again, and then the two would go on like that for good. No gone mark, because nobody erased it. */
  tidy(m){const here=this.slots().map(n=>(this.mine(n)||{}).aid);for(const k in this.all){const aid=k.startsWith('adv_')?k.slice(4):'';if(!this.ID.test(aid)||aid===m.aid||here.includes(aid))continue;
      const t=this.read(aid);if(t.kind==='save'&&Trail.has(m.trail,Trail.head(t.trail))){delete this.all[k];App.send({do:'cloudDel',k});}}},
  away(){try{const a=JSON.parse(Store.getItem(this.AWAY));return Array.isArray(a)?a.filter(o=>o&&this.ID.test(o.aid)&&Trail.ok(o.trail)&&typeof o.save==='string'):[];}catch(e){return[];}},
  /** Does iCloud still know the ones that were sent there to wait? Asked after every start and whenever it has news, because it may throw away what it
   *  had taken. The copy here goes when it isn't needed any more: the adventure is in a slot again, somebody has played on in it, or it was erased. The
   *  same state under its old name is not enough, because other phones may write over that one. */
  recall(){this.sure=true;const a=this.away();if(!a.length)return;
    const near=[...this.slots().map(n=>(this.mine(n)||{}).trail),...Object.values(this.gone)],far=Object.keys(this.all).filter(k=>k.startsWith('adv_')).map(k=>this.read(k.slice(4)));
    const need=a.filter(o=>{const h=Trail.head(o.trail);return!near.some(t=>Trail.has(t,h))&&!far.some(t=>Trail.has(t.trail,h)&&(t.kind==='gone'||!Trail.has(o.trail,Trail.head(t.trail))));});
    for(const o of need)if(!this.flying['adv_'+o.aid]&&this.decide(o,this.read(o.aid),undefined,false)==='up')this.put('adv_'+o.aid,JSON.stringify({v:1,at:o.at,slot:0,save:o.save}));
    if(need.length<a.length)Store.setItem(this.AWAY,JSON.stringify(need));},
};
