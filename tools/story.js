// node tools/story.js [--from quest] [--until quest] [--map id --at gate|x,y] [--party "stag:9,bee:8"] [--crests moss,ripple] [--flags a,b] [--play] [--who guy|girl] [--shots dir] [--seconds 600]
// The story bot plays the main quest by following the guide arrow. Prints each quest as it is reached; exits 1 with the reason if it gets stuck.
//   no --from        a brand-new game from the bed
//   --from c5        looks up docs/CHAPTERS.md-style presets below for the state at the start of that chapter
//   --play           really plays the battles with a simple AI instead of auto-winning them
//   --starter X      the starter to pick: firefly (default), ambush or strider
//   --who girl       play as her. Without --from it begins at the title: New Game, who, guide, name, the pictures, and then the bed
//   --reload         saves, closes and reopens the page at every step forward, to catch anything a save forgets
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const A={};process.argv.slice(2).forEach((a,i,l)=>{if(a.startsWith('--'))A[a.slice(2)]=l[i+1]&&!l[i+1].startsWith('--')?l[i+1]:true;});
const CR=['moss','ripple','spore','cloud','honey','dune','neon','colony'];
const P=require('./presets.js');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:864}});let errs=0;p.on('pageerror',e=>{errs++;console.log('PAGEERROR',e.message)});p.on('console',m=>{const t=m.text();if(/^unknown object|willReadFrequently/.test(t))return;console.log('['+m.type()+']',t);if(m.type()==='error')errs++;});
const open=async()=>{await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?test');await p.waitForFunction(()=>window.Test&&Test.manual);};await open();
const pre=P[A.from]||{};const st={map:A.map||pre.map||'dept',party:A.party?A.party.split(',').map(s=>[s.split(':')[0],+s.split(':')[1]]):pre.party||[],flags:Object.assign({},pre.flags,Object.fromEntries((A.flags||'').split(',').filter(Boolean).map(f=>[f,1]))),items:pre.items,crests:A.crests?A.crests.split(','):CR.slice(0,pre.crests||0),quest:A.from||undefined,at:A.at||pre.at,enter:true,who:A.who};
const setup=([o])=>{const std=(n,r)=>{if(!Scenes.defs[n]){console.warn('stand-in for scene '+n);Scenes.register(n,{update(){Scenes.pop(typeof r==='function'?r(this):r);},draw(){}});}};
 std('battle',{win:true});std('evolve');std('crest');std('credits');std('shop');std('hotel');for(const m of['runner','cicada','strider','sudoku','dungball','dragonfly','flight','sorting'])std(m,{win:true,score:100});
 if(o.until&&!QUESTS[o.until])defQuest(o.until,{text:'(not written yet)'});   // the next chapter may still be a stub
 Test.fast=true;Test.winAll=!o.play;if(o.starter)Test.starter=o.starter;
 const say=Dialog.say;Dialog.say=function(...q){if(this.active)console.error('WIPED OFF THE SCREEN by "'+String(q[1]).slice(0,60)+'": '+(this.active.pages[0]||[]).join(' '));return say.apply(this,q);};   // two at once: the first is never read
 window.__fights=[];const push=Scenes.push;Scenes.push=function(n,a){const r=push.call(this,n,a);if(n==='battle')r.then(x=>{const L=a.foes||a.team||a.foe||a.wild||[],who=a.name||(Array.isArray(L)?L:[L]).map(f=>f&&(f.id||f[0]||f)).join('+')||'wild';__fights.push(`${who} ${x&&x.win?'won':x&&x.lose?'LOST':JSON.stringify(x)} (team ${G.party.map(b=>b.lv).join(' ')})`);});return r;};};
const O={starter:A.starter,until:A.until===true?undefined:A.until,play:!!A.play,reload:!!A.reload};
const begin=async([st,o])=>{if(typeof st.at==='string'){if(/,/.test(st.at))[st.x,st.y]=st.at.split(',').map(Number);else[st.x,st.y]=arrival(st.map,st.at);}
 const k=st.flags.kingBug;if(typeof k==='string')st.flags.kingBug=newBug(k.split(':')[0],+k.split(':')[1],{key:'king'});
 await Test.start(st);};
// from the title, the way a player does it, with the buttons
const title=async who=>{const here=()=>Scenes.top&&Scenes.top.name,at=async n=>{for(let i=0;i<1200&&here()!==n;i++)await Test.run(1,false);if(here()!==n)throw new Error('waited for '+n+', got '+here());await Test.run(40);};
 Scenes.stack=[];Scenes.push('title',{menu:true});await Test.run(60);UI.setFocus('new','title');await Test.press('a');await at('hero');await Test.press(who==='girl'?'right':'left');await Test.press('a');await at('guidance');await Test.press('a');await at('naming');await Test.press('a');await at('prologue');await Test.press('b');await Test.run(80,false);await Test.press('b');await at('world');
 if(G.who!==who)throw new Error('chose '+who+', became '+G.who);if(Save.info(0).who!==who)throw new Error('the slot says '+Save.info(0).who);return`${G.name}, the ${G.who}, on ${G.map}`;};
// one leg of the journey: all of it, or up to the next change worth saving
const leg=async o=>{const mark=()=>G.quest+'|'+Object.keys(G.flags).length+'|'+G.party.length,m0=mark();if(o.asked)Test.asked=o.asked;const r=await Test.story({until:o.until,winAll:!o.play,max:20000,asked:o.asked,stop:o.reload?()=>mark()!==m0:null});
 if(o.reload){r.end=G.quest===o.until||!!(o.until&&Test.reached&&Test.reached.has(o.until))||!!G.flags.gameDone;r.asked=Test.asked;if(r.ok&&!r.end&&!Save.write(0))throw new Error('could not save');}return r;};
let done=false,result=null,saves=0,busy=false;(async()=>{await p.evaluate(setup,[O]);if(A.who&&!A.from&&!A.map)console.log('new game: '+await p.evaluate(title,A.who));else await p.evaluate(begin,[st,O]);for(let asked;;){const r=await p.evaluate(leg,Object.assign({asked},O));if(!O.reload||!r.ok||r.end){result=r;break;}asked=r.asked;saves++;busy=true;await open();await p.evaluate(setup,[O]);
  await p.evaluate(async()=>{if(!Save.load(0))throw new Error('could not load');Scenes.stack=[];Scenes.push('world',{map:G.map,x:G.x,y:G.y,dir:G.dir});World.banner=null;await Test.run(3);});busy=false;}})().then(()=>done=true,e=>{console.log('CRASH',e.message);done=true;errs++;});
const t0=Date.now();let last='',n=0;while(!done&&Date.now()-t0<(+A.seconds||600)*1000){await new Promise(r=>setTimeout(r,A.shots?700:1500));if(busy)continue;const w=await p.evaluate(()=>window.G!==undefined||typeof G!=='undefined'?Test.where():null).catch(()=>null);if(w&&w.quest!==last){last=w.quest;console.log(`${((Date.now()-t0)/1000).toFixed(0)}s  ${w.quest}  ${w.map} ${w.x},${w.y}  lv${w.lv} crests${w.crests}`);}if(A.shots&&w){fs.mkdirSync(A.shots,{recursive:true});await p.screenshot({path:path.join(A.shots,String(n++).padStart(4,'0')+'.png')});}}
const r=result||await p.evaluate(()=>({ok:false,why:'timed out or crashed',at:typeof Test!=='undefined'&&typeof Main!=='undefined'?Test.where():null})).catch(()=>({ok:false,why:'timed out during a reload'}));delete r.asked;if(O.reload)console.log('saved and reopened '+saves+' times');console.log(JSON.stringify(r,null,1));
// Does the chapter leave a player where the next one starts? Only fights on the main road count here, so a little under is fine.
if(A.play&&!O.reload)console.log('FIGHTS '+(await p.evaluate(()=>__fights)).join(' · '));
const BAND={c1:9,c2:14,c3:19,c4:22,c5:26,c6:29,c7:33,c8:36,c8_dome:37,c9:42,c10:46,c11:49,c12:53,c13:53,c14:56},goal=BAND[A.from];if(goal&&A.play&&r.ok){const e=await p.evaluate(()=>({team:(G.party.length?G.party:(G.flags.c13_team||G).party).map(b=>b.lv),money:G.money,fights:G.stats.battles,won:G.stats.wins,lost:G.stats.losses||0}));const top=Math.max(...e.team),gap=top-goal;
console.log(`PACING ${A.from}: started ${(pre.party||[]).map(x=>x[1]).join(' ')||'new'}, ended ${e.team.join(' ')} (goal ${goal}), ${e.fights} fights, ${e.won} won, ${e.money} coins. ${gap<-2?'TOO FEW LEVELS: add or raise required fights, or give Grow Jelly':gap>3?'TOO MANY LEVELS: lower or cut some fights':'ok'}`);}
await b.close();process.exit(r.ok&&!errs?0:1);})();
