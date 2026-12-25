// node tools/story.js [--from quest] [--until quest] [--map id --at gate|x,y] [--party "stag:9,bee:8"] [--crests moss,ripple] [--flags a,b] [--play] [--shots dir] [--seconds 600]
// The story bot plays the main quest by following the guide arrow. Prints each quest as it is reached; exits 1 with the reason if it gets stuck.
//   no --from        a brand-new game from the bed
//   --from c5        looks up docs/CHAPTERS.md-style presets below for the state at the start of that chapter
//   --play           really plays the battles with a simple AI instead of auto-winning them
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const A={};process.argv.slice(2).forEach((a,i,l)=>{if(a.startsWith('--'))A[a.slice(2)]=l[i+1]&&!l[i+1].startsWith('--')?l[i+1]:true;});
const CR=['moss','ripple','spore','cloud','honey','dune','neon','colony'];
const P=require('./presets.js');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:864}});let errs=0;p.on('pageerror',e=>{errs++;console.log('PAGEERROR',e.message)});p.on('console',m=>{const t=m.text();if(/^unknown object/.test(t))return;console.log('['+m.type()+']',t);if(m.type()==='error')errs++;});
await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?test'+(A.testmap?'&testmap':''));await p.waitForFunction(()=>window.Test&&Test.manual);
const pre=P[A.from]||{};const st={map:A.map||pre.map||'dept',party:A.party?A.party.split(',').map(s=>[s.split(':')[0],+s.split(':')[1]]):pre.party||[],flags:Object.assign({},pre.flags,Object.fromEntries((A.flags||'').split(',').filter(Boolean).map(f=>[f,1]))),items:pre.items,crests:A.crests?A.crests.split(','):CR.slice(0,pre.crests||0),quest:A.from||undefined,at:A.at||pre.at,enter:true};
let done=false;p.evaluate(async([st,o])=>{const std=(n,r)=>{if(!Scenes.defs[n]){console.warn('stand-in for scene '+n);Scenes.register(n,{update(){Scenes.pop(typeof r==='function'?r(this):r);},draw(){}});}};
 std('battle',{win:true});std('evolve');std('crest');std('credits');std('shop');std('hotel');for(const m of['runner','cicada','strider','sudoku','dungball','dragonfly','flight','sorting'])std(m,{win:true,score:100});
 if(o.until&&!QUESTS[o.until])defQuest(o.until,{text:'(not written yet)'});   // the next chapter may still be a stub
 if(typeof st.at==='string'){if(/,/.test(st.at))[st.x,st.y]=st.at.split(',').map(Number);else[st.x,st.y]=arrival(st.map,st.at);}
 Test.fast=true;Test.winAll=!o.play;window.__shots=[];await Test.start(st);window.__r=await Test.story({until:o.until,max:o.max||20000});},[st,{until:A.until===true?undefined:A.until,play:!!A.play}]).then(()=>done=true,e=>{console.log('CRASH',e.message);done=true;errs++;});
const t0=Date.now();let last='',n=0;while(!done&&Date.now()-t0<(+A.seconds||600)*1000){await new Promise(r=>setTimeout(r,A.shots?700:1500));const w=await p.evaluate(()=>window.G!==undefined||typeof G!=='undefined'?Test.where():null).catch(()=>null);if(w&&w.quest!==last){last=w.quest;console.log(`${((Date.now()-t0)/1000).toFixed(0)}s  ${w.quest}  ${w.map} ${w.x},${w.y}  lv${w.lv} crests${w.crests}`);}if(A.shots&&w){fs.mkdirSync(A.shots,{recursive:true});await p.screenshot({path:path.join(A.shots,String(n++).padStart(4,'0')+'.png')});}}
const r=await p.evaluate(()=>window.__r||{ok:false,why:'timed out',at:Test.where()});console.log(JSON.stringify(r,null,1));
// Does the chapter leave a player where the next one starts? Only fights on the main road count here, so a little under is fine.
const BAND={c1:9,c2:14,c3:19,c4:22,c5:26,c6:29,c7:33,c8:38,c9:42,c10:46,c11:49,c12:53,c13:53,c14:56},goal=BAND[A.from];if(goal&&A.play&&r.ok){const e=await p.evaluate(()=>({team:G.party.map(b=>b.lv),money:G.money,fights:G.stats.battles,won:G.stats.wins,lost:G.stats.losses||0}));const top=Math.max(...e.team),gap=top-goal;
console.log(`PACING ${A.from}: started ${(pre.party||[]).map(x=>x[1]).join(' ')||'new'}, ended ${e.team.join(' ')} (goal ${goal}), ${e.fights} fights, ${e.won} won, ${e.money} coins. ${gap<-2?'TOO FEW LEVELS: add or raise required fights, or give Grow Jelly':gap>3?'TOO MANY LEVELS: lower or cut some fights':'ok'}`);}
await b.close();process.exit(r.ok&&!errs?0:1);})();
