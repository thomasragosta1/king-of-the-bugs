// The mistakes that are easy to make when many chapters share one page:
//   the same function, person, map, quest, prop, clothes or pickup flag defined by two files;
//   sounds, songs, maps, gates, quests, people, items and bugs that don't exist;
//   talk and gifts without await in front of them;
//   em dashes, and *marks* where they aren't understood;
//   {he|she} that is broken, or stands where nobody turns it into one of the two;
//   text smaller than 18, buttons too small for a thumb, and closed ways that let you through;
//   people you talk to or fight who stand inside a wall, a car or a sign, in any state of the story.
//   node tools/lint.js            exit code 1 if anything is wrong
const {chromium}=require('playwright');const vm=require('vm'),fs=require('fs'),path=require('path');
/** Every piece of text in a file: [text, line, the code in front of it with all other texts emptied]. Inside `…${here}…` it goes on looking. */
function texts(s){const out=[];let i=0,code='',line=1;const up=k=>{for(;i<k&&i<s.length;i++)if(s[i]==='\n')line++;};
  const quote=q=>{const at=line;let t='';up(i+1);for(;i<s.length&&s[i]!==q;){if(s[i]==='\\'){t+=s[i+1]==='n'?'\n':s[i+1];up(i+2);}else if(q==='`'&&s[i]==='$'&&s[i+1]==='{'){t+='\0';code+='(';up(i+2);run('}');up(i+1);}else{t+=s[i];up(i+1);}}up(i+1);out.push([t,at,code.slice(-160)]);code+=q+q;};
  const run=end=>{let d=0;while(i<s.length){const c=s[i],n=s[i+1];if(c==='/'&&n==='/'){const k=s.indexOf('\n',i);up(k<0?s.length:k);}else if(c==='/'&&n==='*'){const k=s.indexOf('*/',i);up(k<0?s.length:k+2);}
      else if(c==='/'&&/(^|[=(,:;!&|?{}\[+\-*%<>~^]|\breturn|\btypeof)\s*$/.test(code.slice(-12))){let k=i+1,set=false;for(;k<s.length&&(set||s[k]!=='/');k++){if(s[k]==='\\')k++;else if(s[k]==='[')set=true;else if(s[k]===']')set=false;}up(k+1);code+='/ /';}
      else if(c==="'"||c==='"'||c==='`')quote(c);else{if(end&&c==='{')d++;if(end&&c==='}'&&!d--)return;code+=c;up(i+1);}}};run();return out;}
const HIS=/\b(he|him|his|himself|boys?|guys?|man|sir|mister|son|brother|lad)\b/i,HER=/\b(she|hers?|herself|girls?|woman|lady|ma'am|miss|daughter|sister|lass)\b/i;
/** What is wrong with the {he|she} in a text, or null. {name} is the only other thing in curly brackets, and what the file fills in itself (own): anything else would be shown with its brackets. */
function heSheWrong(t,own=[]){if(t==='{}')return null;const rest=t.replace(/\{([^{}]*)\}/g,(m,g)=>g==='name'||own.includes(g)?'':'\x01'+g+'\x02');
  for(const m of rest.matchAll(/\x01([^\x02]*)\x02/g)){const p=m[1].split('|');if(p.length!==2)return'{'+m[1]+'} needs one |, for the guy | for the girl. Without one it can only be {name}';const[a,b]=p;if(a===b)return'says the same for both';if(HER.test(a)&&HIS.test(b)&&!HIS.test(a)&&!HER.test(b))return'{'+m[1]+'} is the wrong way round: the guy comes first';if(p.some(q=>/^\s|\s$/.test(q)))return'has a space at the edge, and it would be shown';
    if(p.some(q=>/[*~^]/.test(q)&&['*','~','^'].some(k=>q.split(k).length%2===0)))return'has a *mark* that ends outside';const f=q=>(/[a-z]/i.exec(q)||[''])[0];if(f(a)&&f(b)&&/[A-Z]/.test(f(a))!==/[A-Z]/.test(f(b)))return'has a capital on one side only';}
  const left=rest.replace(/\x01[^\x02]*\x02/g,'');return t.length>1&&/[{}]/.test(left)?'is not closed, or not opened':null;}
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
  // options the engine doesn't know are ignored without a word; notes worked out in semitones are a tune, and the engine has to be told (docs/ENGINE.md, Sound)
  for(const[f,m]of all(/\b(?:s\.sfx|ui\.sfx|Sfx)\([^;{}]*\{([^{};]*)\}\)/g)){const at=f+':'+src[f].slice(0,m.index).split('\n').length+' '+m[0].slice(0,60),bad=/(?:^|,)\s*(pitch|vol|volume|rate|gain|p|d|delay):/.exec(m[1]);if(bad)say('SOUND OPTION THAT DOES NOTHING',at);else if(/\br:[^,]*(\bpitch\(|Math\.pow\(2,|2\*\*\()/.test(m[1])&&!/\btune:/.test(m[1]))say('TUNE WITHOUT tune:1',at);}
  // the same for sounds that are picked out of a list or by a condition
  for(const[f,m]of all(/\b(?:s\.sfx|ui\.sfx|Sfx)\(((?:\[[^\]]*\]|[^'(),{}[\]]*\?\s*'\w+'\s*:\s*'\w+'))/g))for(const n of m[1].matchAll(/(?:[[,?:]\s*)'(\w+)'/g))if(!have.sfx.includes(n[1]))say('NO SUCH SOUND',n[1]+' in '+f);
  for(const[f,m]of all(/\bs\.heal\(\);\s*(?:await )?(?:s\.battle|s\.wild|fight)\(/g))say('A FIGHT ENDS THE HEALING TUNE AT ONCE: s.heal({small:1})',f+':'+src[f].slice(0,m.index).split('\n').length);
  for(const[f,m]of all(/\bmusic:\(\)=>[^,;]*?'(\w+)':'(\w+)'/g))for(const n of[m[1],m[2]])if(!have.songs.includes(n))say('NO SUCH SONG',n+' in '+f);
  for(const[f,m]of all(/(?:\b(?:s\.music|Music)\(|\bmusic:)'(\w+)'(?!\s*\+)/g))if(!have.songs.includes(m[1]))say('NO SUCH SONG',m[1]+' in '+f);
  for(const[f,m]of all(/\bs\.quest\('(\w+)'/g))if(!have.quests.includes(m[1]))say('NO SUCH QUEST',m[1]+' in '+f);
  for(const[f,m]of all(/\bs\.warp\('(\w+)'(?:,'(\w+)')?/g,chap)){if(!have.maps[m[1]])say('NO SUCH MAP',m[1]+' in '+f);else if(m[2]&&!have.maps[m[1]].includes(m[2]))say('NO SUCH GATE',m[1]+' '+m[2]+' in '+f);}
  const seen={};for(const[k,m]of[...have.flags,...have.fighters]){if(!k)say('PICKUP WITHOUT A FLAG',m);else if(seen[k])say('SAME FLAG FOR TWO THINGS',k+' on '+seen[k]+' and '+m);seen[k]=m;}
  for(const[a,to,at]of have.exits){if(!have.maps[to])say('EXIT TO NOWHERE',a+' to '+to);else if(typeof at==='string'&&!have.maps[to].includes(at))say('NO SUCH GATE',to+' '+at+' from '+a);}
  for(const[f,m]of all(/\b(?:s\.give|s\.take|addItem|hasItem)\('(\w+)'/g))if(!have.items.includes(m[1]))say('NO SUCH ITEM',m[1]+' in '+f);
  for(const[f,m]of all(/\b(?:s\.bug|s\.wild|newBug)\('(\w+)'/g))if(!have.bugs.includes(m[1]))say('NO SUCH BUG',m[1]+' in '+f);
  // talk that nobody waits for is wiped off the screen by the next line. A pop-up lost that way was never seen
  for(const f of files)src[f].split('\n').forEach((l,i)=>{for(const m of l.matchAll(/(?:^|[;{})]|\belse)\s*(s\.(?:say|read|choose|yes|give|gear|show|money|bug|crest|battle|wild|mini)\([^;]*)/g))if(!/quiet:true|^\s*s\.money\(-/.test(m[1])&&!/^\s*(\/\/|\*|\/\*)/.test(l))say('NOBODY WAITS FOR THIS',f+':'+(i+1)+' '+m[1].slice(0,50));});
  for(const f of files)src[f].split('\n').forEach((l,i)=>{const c=l.replace(/\/\/.*$|\/\*.*?\*\/|^\s*\*.*$/g,'');if(/—/.test(c)&&!/^\s*(\/\/|\/\*|\*)/.test(l))say('EM DASH',f+':'+(i+1));});
  // {he|she}: T, wrap and textW know it (heShe in core/ui.js). What goes past them is shown as it is: letters painted into pictures, and the page around the game
  const RAW=/(?:\b(?:fillText|strokeText|glyphs|words|puffy)\([^()]*|\b(?:textContent|innerText|innerHTML|placeholder)\s*\+?=[^;]*|\bsign:\s*)$/;
  const FILLS=/\.replace\((?:'\{(\w+)\}'|\/[^\n]*?\\\{(\w+)\\\}[^\n]*?\/)/g;   // .replace('{W}',…) or .replace(/…\{W\}/g,…): this file puts something there itself
  for(const f of files)if(f!=='core/pack'){const own=[...src[f].matchAll(FILLS)].map(m=>m[1]||m[2]);for(const[t,l,before]of texts(src[f])){if(!/[{}]/.test(t))continue;const w=heSheWrong(t,own),at=f+':'+l+' '+t.replace(/\0/g,'…').slice(0,60);if(w)say('HE OR SHE',at+'   '+w);else if(/\{[^{}]*\|[^{}]*\}/.test(t)&&RAW.test(before))say('HE OR SHE SHOWN AS IT IS',at);}}
  for(const f of fs.readdirSync(ROOT).filter(f=>f.endsWith('.html')))for(const m of fs.readFileSync(path.join(ROOT,f),'utf8').matchAll(/\{[\w' ]*\|[\w' ]*\}/g))say('HE OR SHE SHOWN AS IT IS',f+' '+m[0]);
  // The smallest text is 18. (Under 13 it is in map pixels, which are twice as big. The chunky head font starts at 12.) Letters that are part of a picture, and the caps of keys, may be smaller
  const PICTURE=/^('z'|'REAL STATUE'|k)$/;for(const[f,m]of all(/(?<![\w.$])TO?\(/g)){const s=src[f],a=[];let i=m.index+m[0].length,st=i,d=0,q=null;for(;i<s.length;i++){const c=s[i];if(q){if(c==='\\')i++;else if(c===q)q=null;}else if(c==="'"||c==='"'||c==='`')q=c;else if('([{'.includes(c))d++;else if(')]}'.includes(c)){if(!d--)break;}else if(c===','&&!d){a.push(s.slice(st,i).trim());st=i+1;}}a.push(s.slice(st,i).trim());
    const z=/^(\d+)$|\?(\d+):(\d+)$/.exec(a[3]||'');if(z&&a[6]!=="'head'"&&!PICTURE.test(a[0])&&z.slice(1).some(n=>n>12&&n<18))say('TEXT SMALLER THAN 18',f+':'+s.slice(0,m.index).split('\n').length+' '+a[0].slice(0,50));}
  // A thumb needs 40 units, and an arrow that turns pages 48. Only what is written out as numbers can be read here
  for(const[f,m]of all(/\b(?:UI\.btn|Page\.arrow)\((?!id[,)])/g)){const s=src[f],a=[''];for(let i=m.index+m[0].length,d=0,q=null;i<s.length;i++){const c=s[i];if(q){if(c===q)q=null;}else if(c==="'"||c==='`')q=c;else if('([{'.includes(c))d++;else if(')]}'.includes(c)&&!d--)break;else if(c===','&&!d){a.push('');continue;}a[a.length-1]+=c;}
    const at=f+':'+s.slice(0,m.index).split('\n').length+' '+a[0];if(m[0][0]==='U'){if(+a[4]<40)say('BUTTON TOO SMALL FOR A THUMB',at+' '+a[4]+' tall');continue;}
    const o=a[4]||'',n=k=>+(new RegExp('\\b'+k+':(\\d+)').exec(o)||[0,k==='w'?34:44])[1],r=((/reach:\[([\d,]+)\]/.exec(o)||[0,'0,0,0,0'])[1]).split(',').map(Number),w=n('w')+r[0]+r[2],h=n('h')+r[1]+r[3];if(w<46||h<48)say('BUTTON TOO SMALL FOR A THUMB',at+' '+w+' x '+h);}
  // Every way out at the edge of a map, shut: hold the button towards it for two seconds and say A to the words. You have to end up in front of it
  for(const w of await p.evaluate(async()=>{const bad=[];let n=0;Input.mode='keys';for(const id in MAPS)for(const[k,{x,y,dir,to,need,isDoor}]of exitsOf(MAPS[id]).entries())if(need&&!isDoor&&dir){
      const[dx,dy]=DIRS[dir];await Test.start({map:id,x:x-dx,y:y-dy,dir,flags:{woke:1,gotStarter:1,dressed:1},party:[['stag',9]]});Test.fast=false;
      const W=World,p=W.player,e=exitsOf(MAPS[id])[k];if(W.exitAt(x,y)!==e||!W.free(x-dx,y-dy,p))continue;   // another way is open here, or nobody can stand in front of it
      n++;const was=[e.need,e.no];e.need=()=>false;e.no='No.';
      for(let i=0;i<200;i++){if(Dialog.active){Input.release(dir);if(i%4)Input.release('a');else Input.press('a','keys');}else if(i<120)Input.press(dir,'keys');else{Input.release(dir);Input.release('a');}await Test.run(1,false);}
      if(W.map.id!==id||(p.x-x)*dx+(p.y-y)*dy>=0)bad.push(id+' '+x+','+y+' to '+to+': at '+[W.map.id,p.x,p.y]);[e.need,e.no]=was;}
    return n<15?[...bad,'only '+n+' ways tried']:bad;}))say('A CLOSED WAY LETS YOU THROUGH',w);
  // Everybody you can talk to or fight stands where there is ground: every map as it is at the start of every chapter, and the maps of a chapter once more for every step of it.
  // Who may stand on something solid, and why
  const chair='in the chair at his desk',HIGH={'courtroom auditor':'on the judge\'s bench, and you look up at him','shipbridge cmd':chair,'shipbridge nav':chair,'shipbridge eng':chair,'sorting ch12_squint':'he looks both ways from the top of the wall'},PRE=require('./presets.js'),of={};
  for(const f of chap){const n=/^chapters\/ch(\d\d)/.exec(f);if(!n)continue;const c=of[+n[1]]=of[+n[1]]||{maps:[],quests:[]};for(const m of src[f].matchAll(/\bdefMap\('(\w+)'/g))c.maps.push(m[1]);for(const m of src[f].matchAll(/\bdefQuest\('(\w+)'/g))c.quests.push(m[1]);}
  const LOOK=[...Object.keys(PRE).map(k=>[k,PRE[k],[k==='post'?'':k],null]),...Object.keys(of).filter(n=>of[n].quests.length).map(n=>['c'+n,PRE['c'+Math.max(2,n)],of[n].quests,of[n].maps])],where={};let looks=0;
  await Promise.all([0,1].map(async k=>{const q=await b.newPage();q.on('pageerror',e=>say('PAGE ERROR',e.message));await q.goto('file://'+path.join(ROOT,'index.html')+'?test');await q.waitForFunction(()=>window.Test&&Test.manual);
    for(const[c,pre,quests,maps]of LOOK.filter((x,i)=>i%2===k)){const r=await q.evaluate(async([pre,quests,maps])=>{const out=[];let n=0;for(const quest of quests)for(const id of maps||Object.keys(MAPS)){const flags=Object.assign({},pre.flags);if(typeof flags.kingBug==='string')flags.kingBug=newBug('pillbug',50,{key:'king'});
        await Test.start({map:id,party:[['stag',40]],flags,quest,crests:Object.keys(CRESTS).slice(0,pre.crests||0),frames:1});Script.running=0;n++;
        for(const e of World.ents)if(e.kind==='npc'&&!e.hidden&&!(e.z>0)&&e.def&&(e.def.talk||e.def.trainer)&&!World.ground(e.x,e.y)){const o=World.objs.find(o=>!o.o.flat&&!o.def.flat&&e.x>=Math.floor(o.x)&&e.x<o.x+o.w&&e.y>=o.y&&e.y<o.y+o.h);out.push([id+' '+e.id,e.x+','+e.y+' in '+(o?o.type:World.kind(e.x,e.y)),quest]);}}return[out,n];},[pre,quests,maps]);
      looks+=r[1];for(const[w,t,quest]of r[0])if(!HIGH[w])(where[w+' '+t]=where[w+' '+t]||new Set()).add(quest||c);}}));
  for(const w in where)say('SOMEBODY STANDS INSIDE SOMETHING SOLID',w+'  ('+[...where[w]].slice(0,6).join(' ')+')');if(looks<1500)say('SOMEBODY STANDS INSIDE SOMETHING SOLID','only '+looks+' maps looked at');
  await b.close();const by={};for(const[k,t]of notes)(by[k]=by[k]||new Set()).add(t);for(const k in by){console.log(k);for(const t of by[k])console.log('   '+t);}
  console.log(files.length+' files, '+notes.length+' notes');process.exit(notes.length?1:0);
})();
