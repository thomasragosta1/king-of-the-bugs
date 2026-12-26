// The mistakes that are easy to make when many chapters share one page:
//   the same function, person, map, quest, prop, clothes or pickup flag defined by two files;
//   sounds, songs, maps, gates, quests, people, items and bugs that don't exist;
//   talk and gifts without await in front of them;
//   em dashes, and *marks* where they aren't understood.
//   node tools/lint.js            exit code 1 if anything is wrong
const {chromium}=require('playwright');const vm=require('vm'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(ROOT,'js',f+'.js'),'utf8');
(async()=>{
  const notes=[],say=(k,t)=>notes.push([k,t]);
  const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>say('PAGE ERROR',e.message));
  await p.goto('file://'+path.join(ROOT,'index.html')+'?test');await p.waitForFunction(()=>window.Test&&Test.manual);
  const files=await p.evaluate(()=>[...document.scripts].map(s=>(s.getAttribute('src')||'').replace(/\?.*/,'')).filter(s=>/^js\//.test(s)).map(s=>s.slice(3,-3)));
  // global functions: they are hoisted before a file runs, so running each file alone and ignoring the crash shows its real globals
  const who={};for(const f of files){const c=vm.createContext({});try{vm.runInContext(read(f),c,{timeout:2000});}catch(e){}for(const k of Object.keys(c))(who[k]=who[k]||[]).push(f);}
  for(const k in who)if(who[k].length>1)say('SAME GLOBAL FUNCTION',k+': '+who[k].join(', '));
  const src=Object.fromEntries(files.map(f=>[f,read(f)])),chap=files.filter(f=>f.startsWith('chapters/')),all=(re,list=files)=>{const o=[];for(const f of list)for(const m of src[f].matchAll(re))o.push([f,m]);return o;};
  const twice=(k,re,list)=>{const s={};for(const[f,m]of all(re,list))(s[m[1]]=s[m[1]]||[]).push(f);for(const i in s)if(new Set(s[i]).size>1||s[i].length>1)say(k,i+': '+s[i].join(', '));};
  twice('SAME MAP',/\bdefMap\('(\w+)'/g);twice('SAME QUEST',/\bdefQuest\('(\w+)'/g);twice('SAME PROP',/\bdefObj\('(\w+)'/g);
  // people: which file set each CAST entry, in loading order
  const cast={};for(const f of ['story/dialog',...chap]){const s=src[f];for(const m of s.matchAll(/Object\.assign\(CAST,\{/g)){let i=m.index+m[0].length,d=1,q=null,st=i;for(;d&&i<s.length;i++){const c=s[i];if(q){if(c==='\\')i++;else if(c===q)q=null;}else if(c==="'"||c==='"'||c==='`')q=c;else if(c==='{')d++;else if(c==='}')d--;}
      const body=s.slice(st,i-1);let k=0;q=null;let e='';for(let j=0;j<body.length;j++){const c=body[j];if(q){if(c==='\\')j++;else if(c===q)q=null;continue;}if(c==="'"||c==='"'||c==='`'){q=c;continue;}if(c==='{'){if(!k){const n=/(\w+)\s*:\s*$/.exec(body.slice(0,j));if(n){const nm=/name:\s*(['"])(.*?)\1/.exec(body.slice(j,j+160));(cast[n[1]]=cast[n[1]]||[]).push([f,nm&&nm[2]]);}}k++;}else if(c==='}')k--;}}}
  for(const i in cast)if(new Set(cast[i].map(x=>x[1])).size>1)say('SAME PERSON ID, DIFFERENT PEOPLE',i+': '+cast[i].map(x=>x.join(' = ')).join(', '));
  // things that must exist
  const have=await p.evaluate(()=>({sfx:Audio2.sounds(),songs:Audio2.songs(),maps:Object.fromEntries(Object.keys(MAPS).map(k=>[k,Object.keys(MAPS[k].gates||{})])),quests:Object.keys(QUESTS),items:Object.keys(ITEMS),bugs:Object.keys(BUGS),
    flags:Object.values(MAPS).flatMap(m=>(m.objects||[]).filter(o=>o[3]&&o[3].item).map(o=>[o[3].item.flag,m.id])),fighters:Object.values(MAPS).flatMap(m=>(m.npcs||[]).filter(n=>n.trainer).map(n=>['beat_'+n.id,m.id])),
    exits:Object.values(MAPS).flatMap(m=>exitsOf(m).filter(e=>e.to).map(e=>[m.id,e.to,e.at]))}));
  for(const[f,m]of all(/\b(?:s\.sfx|Sfx)\('(\w+)'\s*[,)]/g))if(!have.sfx.includes(m[1]))say('NO SUCH SOUND',m[1]+' in '+f);
  for(const[f,m]of all(/(?:\b(?:s\.music|Music)\(|\bmusic:)'(\w+)'(?!\s*\+)/g))if(!have.songs.includes(m[1])&&m[1]!=='title')say('NO SUCH SONG',m[1]+' in '+f);
  for(const[f,m]of all(/\bs\.quest\('(\w+)'/g))if(!have.quests.includes(m[1]))say('NO SUCH QUEST',m[1]+' in '+f);
  for(const[f,m]of all(/\bs\.warp\('(\w+)'(?:,'(\w+)')?/g,chap)){if(!have.maps[m[1]])say('NO SUCH MAP',m[1]+' in '+f);else if(m[2]&&!have.maps[m[1]].includes(m[2]))say('NO SUCH GATE',m[1]+' '+m[2]+' in '+f);}
  const seen={};for(const[k,m]of[...have.flags,...have.fighters]){if(!k)say('PICKUP WITHOUT A FLAG',m);else if(seen[k])say('SAME FLAG FOR TWO THINGS',k+' on '+seen[k]+' and '+m);seen[k]=m;}
  for(const[a,to,at]of have.exits){if(!have.maps[to])say('EXIT TO NOWHERE',a+' to '+to);else if(typeof at==='string'&&!have.maps[to].includes(at))say('NO SUCH GATE',to+' '+at+' from '+a);}
  for(const[f,m]of all(/\b(?:s\.give|s\.take|addItem|hasItem)\('(\w+)'/g))if(!have.items.includes(m[1]))say('NO SUCH ITEM',m[1]+' in '+f);
  for(const[f,m]of all(/\b(?:s\.bug|s\.wild|newBug)\('(\w+)'/g))if(!have.bugs.includes(m[1]))say('NO SUCH BUG',m[1]+' in '+f);
  // talk that nobody waits for is wiped off the screen by the next line. A pop-up lost that way was never seen
  for(const f of files)src[f].split('\n').forEach((l,i)=>{for(const m of l.matchAll(/(?:^|[;{})]|\belse)\s*(s\.(?:say|read|choose|yes|give|gear|show|money|bug|crest|battle|wild|mini)\([^;]*)/g))if(!/quiet:true|^\s*s\.money\(-/.test(m[1])&&!/^\s*(\/\/|\*|\/\*)/.test(l))say('NOBODY WAITS FOR THIS',f+':'+(i+1)+' '+m[1].slice(0,50));});
  for(const f of files)src[f].split('\n').forEach((l,i)=>{const c=l.replace(/\/\/.*$|\/\*.*?\*\/|^\s*\*.*$/g,'');if(/—/.test(c)&&!/^\s*(\/\/|\/\*|\*)/.test(l))say('EM DASH',f+':'+(i+1));});
  await b.close();const by={};for(const[k,t]of notes)(by[k]=by[k]||new Set()).add(t);for(const k in by){console.log(k);for(const t of by[k])console.log('   '+t);}
  console.log(files.length+' files, '+notes.length+' notes');process.exit(notes.length?1:0);
})();
