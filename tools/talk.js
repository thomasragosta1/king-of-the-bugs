// node tools/talk.js [c1 c2 ...] [--root dir] [--list n] [--dump file]
// How much does the main story make you read? The story bot plays each chapter, and every text box, word, answer and pause it cannot walk away from is counted.
// The limits are in docs/TALK.md. A chapter over one of them is marked OVER and the exit code is 1.
// Prints a line per chapter. --list n shows the n longest stretches of talk without anything to do in between. --dump writes every line that was said, by quest.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),P=require('./presets.js');
const A=process.argv.slice(2),opt=k=>{const i=A.indexOf('--'+k);return i<0?null:A.splice(i,2)[1];},root=opt('root')||path.join(__dirname,'..'),list=+opt('list')||0,dump=opt('dump');
const ALL=['c1','c2','c3','c4','c5','c6','c7','c8','c8_dome','c9','c10','c11','c12','c13','c14'],want=A.length?A:ALL;
const CR=['moss','ripple','spore','cloud','honey','dune','neon','colony'];
const MAX={boxes:120,words:1050,asks:10,waits:70,row:8,peak:12,peaks:2};   // per chapter. row: boxes on end before you can do something; peaks: how many scenes may go up to peak
const BIG={c5:1.4,c12:1.3,c14:1.3};   // the long chapters
const count=()=>{const T=window.__talk={said:[],waits:0,steps:0,games:{},runs:[],run:null};
  const words=pg=>pg.map(l=>l.join(' ')).join(' ').replace(/[*~^]/g,'').split(/\s+/).filter(Boolean).length,end=()=>{if(T.run&&T.run.boxes)T.runs.push(T.run);T.run=null;};
  const say=Dialog.say;Dialog.say=function(who,text,o={}){const r=say.call(this,who,text,o),a=this.active,n=a.pages.filter(p=>p.length>1||p[0]!=='').length,w=words(a.pages);
    T.said.push({q:G.quest,who:a.who||'',n,w,ask:o.choices?o.choices.map(c=>c.t||c):0,t:a.pages.map(p=>p.join(' ')).join(' / ')});if(!T.run)T.run={q:G.quest,map:World.map&&World.map.id,boxes:0,words:0,first:a.pages[0].join(' ')};T.run.boxes+=n;T.run.words+=w;return r;};
  const wait=Script.wait;Script.wait=function(n){T.waits+=Math.max(0,n);return wait.call(this,n);};
  const step=World.arrived;World.arrived=function(p){if(!Script.running){T.steps++;end();}return step.call(this,p);};
  // a scene with texts() is a story in pictures: it is read like talk, and it does not break up a stretch
  const push=Scenes.push;Scenes.push=function(n,a){const tx=(Scenes.defs[n]||{}).texts;if(tx)for(const t of tx(a)){const w=t.split(/\s+/).length;T.said.push({q:G.quest,who:'picture',n:1,w,ask:0,t});if(!T.run)T.run={q:G.quest,map:World.map&&World.map.id,boxes:0,words:0,first:t};T.run.boxes++;T.run.words+=w;}
    if(!['reveal','gotit','world'].includes(n)){T.games[n]=(T.games[n]||0)+1;if(!tx)end();}return push.call(this,n,a);};T.end=end;};
const next=c=>ALL[ALL.indexOf(c)+1];
(async()=>{const b=await chromium.launch(),out={},t0=Date.now(),jobs=want.slice();let bad=0;
  const work=async()=>{for(let c;(c=jobs.shift());){const p=await b.newPage({viewport:{width:480,height:432}});p.on('pageerror',e=>{bad++;console.log('PAGEERROR',c,e.message);});
    await p.goto('file://'+path.resolve(root,'index.html')+'?test');await p.waitForFunction(()=>window.Test&&Test.manual);const pre=Object.assign({},P[c]||{map:'dept'});pre.crests=CR.slice(0,pre.crests||0);pre.quest=P[c]?c:undefined;
    const r=await p.evaluate(async([src,pre,until])=>{const std=(n,r)=>Scenes.register(n,{update(){Scenes.pop(r);},draw(){}});if(!Scenes.defs.battle)std('battle',{win:true});
      eval('('+src+')()');Test.fast=true;Test.winAll=true;let{x,y}=pre;if(typeof pre.at==='string')[x,y]=/,/.test(pre.at)?pre.at.split(',').map(Number):arrival(pre.map,pre.at);const f=Object.assign({},pre.flags);if(typeof f.kingBug==='string')f.kingBug=newBug(f.kingBug.split(':')[0],+f.kingBug.split(':')[1],{key:'king'});
      await Test.start(Object.assign({},pre,{flags:f,x,y,enter:true}));const r=await Test.story({until,max:20000});__talk.end();return{ok:r.ok,why:r.why,at:r.at,talk:__talk,fights:G.stats.battles};},[count.toString(),pre,next(c)||undefined]);
    out[c]=r;if(!r.ok)bad++;await p.close();}};
  await Promise.all([work(),work(),work()]);await b.close();
  const S={boxes:0,words:0,asks:0,waits:0,steps:0,fights:0};let runs=[];
  for(const c of want){const r=out[c],t=r.talk,row={boxes:0,words:0,asks:0};for(const s of t.said){row.boxes+=s.n;row.words+=s.w;row.asks+=s.ask?1:0;}row.waits=t.waits;row.steps=t.steps;row.fights=t.games.battle||0;for(const k in S)S[k]+=row[k];runs.push(...t.runs.map(x=>({c,...x})));
    const long=Math.max(0,...t.runs.map(x=>x.boxes)),g=Object.entries(t.games).filter(([k])=>!/^(battle|menu|evolve|crest|shop)$/.test(k)).map(([k,n])=>k+(n>1?'×'+n:'')).join(' ');
    const k=BIG[c]||1,rows=t.runs.map(x=>x.boxes).filter(n=>n>MAX.row),over=[row.boxes>MAX.boxes*k&&'boxes',row.words>MAX.words*k&&'words',row.asks>MAX.asks*k&&'questions',row.waits/60>MAX.waits*k&&'pauses',(rows.length>MAX.peaks||Math.max(0,...rows)>MAX.peak)&&'too long in a row ('+rows.length+' scenes)'].filter(Boolean);if(over.length)bad++;
    console.log(`${c.padEnd(8)} ${r.ok?'':'STUCK '+r.why+' '} ${String(row.boxes).padStart(4)} boxes ${String(row.words).padStart(5)} words ${String(row.asks).padStart(3)} questions, longest ${String(long).padStart(3)} in a row, ${String(Math.round(row.waits/60)).padStart(4)} s of pauses | ${String(row.steps).padStart(5)} steps ${String(row.fights).padStart(3)} fights | ${g}${over.length?'\n         OVER: '+over.join(', '):''}`);}
  console.log(`ALL      ${S.boxes} boxes, ${S.words} words (${Math.round(S.words/200)} min of reading), ${S.asks} questions, ${Math.round(S.waits/3600)} min of pauses | ${S.steps} steps, ${S.fights} fights | ${Math.round((Date.now()-t0)/1000)} s`);
  if(list)for(const x of runs.sort((a,b)=>b.boxes-a.boxes).slice(0,list))console.log(`  ${x.boxes} boxes, ${x.words} words  ${x.c} ${x.q} on ${x.map}: "${x.first.slice(0,70)}"`);
  if(dump)fs.writeFileSync(dump,want.map(c=>`\n# ${c}\n`+out[c].talk.said.map(s=>`[${s.q}] ${s.who||'-'} (${s.n}): ${s.t}${s.ask?'  >> '+s.ask.join(' | '):''}`).join('\n')).join('\n'));
  process.exit(bad?1:0);})();
