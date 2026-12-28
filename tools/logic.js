// tools/logic.js — does the game make sense? Checks the rules a player would notice being wrong.
//   node tools/logic.js          prints every rule with ok / WRONG and the numbers behind it; exit code 1 if any rule fails
// The Bugdex here is the first hundred plus the twelve you catch on a line (WATER_BUGS). The late eight in chapters/post.js are not loaded.
// Uses the real data and the real battle rules. Run it after touching bugs.js, moves.js, items.js or rules.js, or the team of a badge fight (tools/bosses.js reads those out of the chapters).
// SAVES: tools/savelist.json has every bug and move that a save of this SAVE_V can hold. A new one without a new SAVE_V would be thrown out of the save by an older app on another phone.
const vm=require('vm'),fs=require('fs'),path=require('path');
const game=files=>{const ctx=vm.createContext({console,localStorage:{getItem:()=>null},setTimeout,location:{protocol:'https:'},navigator:{},document:{addEventListener(){}},addEventListener(){}});ctx.window=ctx;
  for(const f of files)vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8'),ctx,{filename:f+'.js'});return ctx;};
const ctx=game(['core/app','core/util','core/state','core/legacy','data/bugs','data/moves','data/items','battle/rules']);
// the same once more with the late eight. The rest of post.js needs the whole game, so it stops somewhere after them
const full=game(['core/app','core/util','core/state','data/bugs','data/moves']);vm.runInContext('var CAST={}',full);try{vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/chapters/post.js'),'utf8'),full);}catch(e){}
ctx.LIST=require('./savelist.json');ctx.BOSS=require('./bosses.js');
// every line of the game that touches a meter kept in the save
ctx.SAVEDHUM=[];(function look(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())look(f);else if(/\.js$/.test(e.name)&&/\bG\.hum\b/.test(fs.readFileSync(f,'utf8')))ctx.SAVEDHUM.push(e.name);}})(path.join(__dirname,'../js'));
ctx.HAVE=vm.runInContext('({bugs:Object.keys(BUGS),moves:Object.keys(MOVES)})',full);
vm.runInContext(`(${async function(){
  Math.random=seeded(7);let wrong=0;for(const id of WATER_BUGS)if(!DEX.includes(id))DEX.push(id);
  const rule=(ok,text,why='')=>{if(!ok)wrong++;console.log((ok?'  ok     ':'  WRONG  ')+text+(why&&(!ok||why.length<110)?'  ('+why+')':''));},head=s=>console.log('\n'+s),pct=x=>Math.round(100*x)+'%';
  const T=Object.keys(TYPES),beats=(a,b)=>TYPES[a].strong.includes(b),tot=id=>{const b=BUGS[id].base;return b.hp+b.atk+b.def+b.spd;},st=()=>{const g=freshState();g.flags.humTold=true;return g;};G=st();

  head('WHAT BEATS WHAT');
  rule(T.every(t=>TYPES[t].strong.length===2&&TYPES[t].weak.length===2),'every type beats two and loses to two');
  rule(T.every(a=>T.every(b=>!(beats(a,b)&&beats(b,a)))&&!beats(a,a)),'nothing beats each other or itself');
  rule(T.every(a=>T.every(b=>typeMult(a,b)===(beats(a,b)?1.5:beats(b,a)?.7:1))),'strong ×1.5, weak ×0.7, everything else ×1');
  const starters=DEX.filter(i=>BUGS[i].starter),S=starters.map(i=>BUGS[i].type);
  rule(S.every(a=>S.filter(b=>beats(a,b)).length===1&&S.filter(b=>beats(b,a)).length===1),'the three starters beat each other in a circle',S.map(a=>a+' beats '+S.find(b=>beats(a,b))).join(', '));
  rule(T.every(t=>TYPES[t].strong.every(o=>(TYPES[t].why[o]||'').length>8)),'every win has a reason to show the player');
  const count=T.map(t=>DEX.filter(i=>BUGS[i].type===t).length);rule(Math.min(...count)>=11,'every type has plenty of bugs',T.map((t,i)=>t+' '+count[i]).join(', '));

  // ── fights between two bugs, no timing presses, best move each time ──
  const view=new Proxy({choose:F=>({k:'move',m:Rules.best(F.a,F.d)}),strike:()=>null,next:F=>F.bench[0],offer:()=>null,learn:()=>-1},{get:(t,k)=>k in t?t[k]:()=>undefined});
  async function duel(a,la,b,lb,n=60){let w=0,t=0;for(let i=0;i<n;i++){G=st();G.party=[newBug(a,la)];const F=new Fight({kind:'trainer',team:[[b,lb]]});const r=await F.run(view);if(r.win)w++;t+=F.turn;}return{win:w/n,turns:t/n};}
  const grown=DEX.filter(i=>!BUGS[i].evo&&BUGS[i].rare!==3);
  head('WHAT AN ADVANTAGE IS WORTH');
  for(const lv of[12,30,50]){
    let s=0,e=0,d=0,k=0,u=0,o=0,turns=0;for(let i=0;i<220;i++){const a=pick(grown),A=BUGS[a].type,near=grown.filter(b=>b!==a&&Math.abs(tot(b)-tot(a))<26),strong=near.filter(b=>beats(A,BUGS[b].type)),even=near.filter(b=>typeMult(A,BUGS[b].type)===1);
      if(!strong.length||!even.length)continue;const r1=await duel(a,lv,pick(strong),lv,3),r2=await duel(a,lv,pick(even),lv,3),r3=await duel(a,lv+Math.ceil(lv*.15),pick(even),lv,3),r4=await duel(a,lv+Math.ceil(lv*.5),pick(strong),lv,1);s+=r1.win;e+=r2.win;d+=r3.win;u+=r4.win;turns+=r2.turns;k++;}
    s/=k;e/=k;d/=k;u/=k;turns/=k;
    rule(s>=.68&&s<=.97,`level ${lv}: the stronger type usually wins an even fight`,pct(s));rule(e>=.36&&e<=.64,`level ${lv}: no type edge is close to a coin toss`,pct(e));
    rule(d>=.6,`level ${lv}: being 15% higher level helps`,pct(d));rule(turns>=2.8&&turns<=6.5,`level ${lv}: an even duel takes 3 to 6 turns`,turns.toFixed(1));
  }
  for(const lv of[8,30,50]){const r=[];for(const a of starters){const b=starters.find(x=>beats(BUGS[a].type,BUGS[x].type));r.push([a,b,(await duel(a,lv,b,lv,120)).win]);}rule(r.every(x=>x[2]>=.6),`level ${lv}: each starter really does beat the one it should`,r.map(x=>`${x[0]} v ${x[1]} ${pct(x[2])}`).join(', '));}

  { // every grown bug against a spread of others, both playing their best: nobody may stall for ever
    const long=[];for(const lv of[12,30,50])for(const a of grown)for(let i=0;i<12;i++){const b=pick(grown);G=st();G.party=[newBug(a,lv)];const F=new Fight({kind:'trainer',team:[[b,lv]]});
      await F.run(new Proxy({choose:f=>{if(f.turn>45){f.over={ran:true};}return{k:'move',m:Rules.best(f.a,f.d)};}},{get:(t,k)=>k in t?t[k]:view[k]}));if(F.turn>40)long.push(`${a} v ${b} at ${lv}`);}
    rule(!long.length,'no fight can go on for ever',long.slice(0,4).join(', '));
    G=st();G.party=[newBug('stag',30)];G.party[0].moves=['Wing Case'];const F=new Fight({kind:'trainer',team:[['bullet',30]]});let n=0;const r=await F.run(new Proxy({choose:f=>{if(++n>200)f.over={win:true};return{k:'move',m:MOVES['Wing Case']};}},{get:(t,k)=>k in t?t[k]:view[k]}));
    rule(!!r.lost,'hiding every turn is not a way to win');}

  head('BUGS');
  const evos=DEX.filter(i=>BUGS[i].evo);
  rule(evos.every(i=>tot(BUGS[i].evo[1])>=tot(i)+15),'growing up always makes a bug stronger');
  rule(evos.every(i=>{const e=BUGS[i].evo,a=statsOf({id:i,lv:e[0]}),b=statsOf({id:e[1],lv:e[0]});return b.hp>=a.hp*.95;}),'growing up never costs a chunk of health');
  const babies=new Set(evos),weak=DEX.filter(i=>!babies.has(i)&&tot(i)<215),big=DEX.filter(i=>!BUGS[i].rare&&tot(i)>345);
  rule(!weak.length,'no fully grown bug is useless',weak.join(' '));rule(!big.length,'the strongest bugs are rare or have to be raised',big.join(' '));
  for(let l=2,bad=[];l<=100;l++){for(const i of DEX){const a=statsOf({id:i,lv:l-1}),b=statsOf({id:i,lv:l});if(b.hp<a.hp||b.atk<a.atk||b.def<a.def||b.spd<a.spd)bad.push(i+l);}if(l===100)rule(!bad.length,'levelling up never lowers a stat',bad.slice(0,5).join(' '));}

  head('MOVES');
  const own=[],flat=[],helpless=[];
  for(const i of DEX){let was=0;const from=(DEX.find(j=>BUGS[j].evo&&BUGS[j].evo[1]===i)),min=from?BUGS[from].evo[0]:3;
    for(let l=min;l<=60;l++){const k=movesAt(i,l),best=Math.max(...k.map(n=>moveWorth(n,BUGS[i].type)));if(!k.some(n=>MOVES[n].p))helpless.push(i+l);if(best<was-.01)flat.push(i+l);was=best;if(l===Math.max(min,8)&&!k.some(n=>MOVES[n].p&&MOVES[n].t===BUGS[i].type))own.push(i);}}
  rule(!helpless.length,'every bug can always attack',helpless.slice(0,6).join(' '));rule(!flat.length,'a higher level never means a worse best attack',flat.slice(0,6).join(' '));rule(!own.length,'every bug has an attack of its own type by level 8, or as soon as it grows up',own.join(' '));
  const floor={16:48,24:55,34:64,46:72};for(const l in floor){const low=DEX.filter(i=>!babies.has(i)&&i!=='tardigrade'&&Math.max(...movesAt(i,+l).map(n=>moveWorth(n,BUGS[i].type)))<floor[l]);rule(!low.length,`at level ${l} every grown bug hits properly`,low.join(' '));}
  const names=Object.keys(MOVES),free=names.filter(n=>{const m=MOVES[n],f=m.fxt;return m.p*m.acc/100*(f.multi?(f.multi[0]+f.multi[1])/2:1)>=95&&!f.recoil&&!f.recharge&&!f.charge;});rule(!free.length,'the very strongest moves all have a catch',free.join(', '));
  const early=[];for(const i of DEX)for(const[l,n]of LEARN[i])if(l<14&&moveWorth(n,null)>68)early.push(i+' '+n+'@'+l);rule(!early.length,'nobody gets a finishing move in the first few hours',early.slice(0,5).join(', '));

  head('XP AND LEVELS');
  const share=(foe,fl,me,ml,o)=>Rules.xp({id:foe,lv:fl},{id:me,lv:ml},o)/xpNext(ml);
  let up=true;for(let l=1;l<99;l++)if(xpNext(l+1)<=xpNext(l))up=false;rule(up,'each level takes more XP than the last');
  for(const l of[6,15,30,45,55]){const w=share('bee',l,'stag',l,{fought:true}),t=share('bee',l,'stag',l,{fought:true,trainer:true});rule(1/w>=2&&1/w<=15,`level ${l}: beating wild bugs your own level`,(1/w).toFixed(1)+' wild or '+(1/t).toFixed(1)+" trainers' bugs for a level");}
  const f={id:'bee',lv:20},x=(l,o)=>Rules.xp(f,{id:'stag',lv:l},Object.assign({fought:true},o));
  rule(x(15)>x(20)&&x(20)>x(24),'a bug that is behind catches up faster',`level 15 gets ${x(15)}, 20 gets ${x(20)}, 24 gets ${x(24)}`);rule(x(20,{trainer:true})>x(20),"trainers' bugs give more than wild ones");rule(x(20,{fought:false})<x(20)&&x(20,{fought:false})>=x(20)*.5,'bugs that only watched still get more than half');
  rule(Rules.xp({id:'queenbee',lv:20},{id:'stag',lv:20},{fought:true})>x(20),'tougher bugs are worth more XP');rule(Rules.xp({id:'bee',lv:4},{id:'stag',lv:40},{fought:true})<xpNext(40)/200,"stamping on babies isn't a way to level up");

  head('CATCHING');
  const wild=(id,lv,h,s)=>{const b=newBug(id,lv),m=statsOf(b).hp;return{id,lv,hp:m*h,max:m,status:s,bug:b};};
  const c=(h,o={},id='bee',s=null,lv=20)=>Rules.catchChance(wild(id,lv,h,s),o);
  rule(c(1)<c(.5)&&c(.5)<c(.1),'a tired bug is easier to catch',`${pct(c(1))} fresh, ${pct(c(.5))} half, ${pct(c(.1))} nearly out`);rule(c(.5,{net:1.7})>c(.5)&&c(.5,{net:2.6})>c(.5,{net:1.7}),'better nets are better',`${pct(c(.5))}, ${pct(c(.5,{net:1.7}))}, ${pct(c(.5,{net:2.6}))}`);
  rule(c(.5,{},'bee','sleep')>c(.5),'putting it to sleep helps');rule(c(.3,{},'mantis')<c(.3)&&c(.3,{},'isopod')<c(.3,{},'mantis'),'rarer bugs are harder',`${pct(c(.3))} common, ${pct(c(.3,{},'mantis'))} rare, ${pct(c(.3,{},'isopod'))} very rare`);
  {const g=(h,net,id)=>{const f=wild(id,20,h);f.bug.gold=true;return Rules.catchChance(f,{net});},bad=[],say=[];for(const id of['bee','mantis','isopod'])for(const h of[1,.5]){const v=[1,1.7,2.6].map(n=>g(h,n,id));if(v[1]<v[0]*1.1||v[2]<v[1]*1.1)bad.push(id+' '+h+' '+v.map(pct));if(id!=='bee')say.push(v.map(pct).join('/'));}
    rule(!bad.length,'a better net shows for golden bugs of every kind too',bad.join(', ')||say.slice(0,2).join(' fresh, ')+' half tired');}rule(c(.2,{net:2.6},'queenbee','sleep')>=.45,'even the rarest are fair with a good net and a plan',pct(c(.2,{net:2.6},'queenbee','sleep')));

  head('MONEY AND ITEMS');
  const I=Object.values(ITEMS),val=(i,hp)=>Math.min(i.heal,hp)/i.price,cheat=I.filter(i=>i.price&&(i.sell||Math.floor(i.price/2))>=i.price*.8);rule(!cheat.length,'nothing sells for what it cost');
  for(const[l,name]of[[8,'early'],[30,'middle'],[52,'late']]){const hp=statsOf({id:'stag',lv:l}).hp,prize=l*12,cost=hp/Math.max(val(ITEMS.berry,hp),val(ITEMS.honey,hp),val(ITEMS.nectar,hp))/hp*hp;rule(prize>=cost*.6,`${name} game: one trainer's prize roughly pays for one full heal`,`prize ${prize}, heal ${Math.round(cost)}, a bug has ${hp} HP`);}
  const potions=['berry','honey','nectar'].map(i=>ITEMS[i]);rule(potions.every((p,i)=>!i||p.price>potions[i-1].price&&p.heal>potions[i-1].heal),'better healing costs more and heals more');
  const band=[[5,9],[9,14],[14,19],[19,22],[22,26],[26,29],[29,33],[33,38],[38,42],[42,46],[46,49],[49,53],[53,56]],earned=band.reduce((a,[p,q])=>a+7*12*(p+q)/2+400,0),clothes=Object.values(GEAR).flatMap(s=>Object.values(s)).reduce((a,g)=>a+(g.price||0),0);
  rule(clothes<earned*.45,'a normal player can afford every piece of clothing',`about ${Math.round(earned)} coins from trainers, clothes cost ${clothes}`);
  head('THE HUM METER');
  {const seen=[],go=async(what,o,v={},me=20)=>{G.party=[newBug('stag',me)];const F=new Fight(o),at=F.hum,how=await F.run(Object.assign(Object.create(view),v));seen.push({what,at,end:F.hum,how});},wild={kind:'wild',team:[['bee',12]]},three={kind:'trainer',team:[['bee',12],['slug',12],['bee',12]]},turns=n=>{let i=0;return{choose:F=>i++<n?{k:'move',m:Rules.best(F.a,F.d)}:{k:'run'}};};
    G=st();G.hum=88;await go('an old save',wild);await go('a win',three);await go('a win and another trainer',three);await go('losing',{kind:'trainer',team:[['stag',40]]},{},12);await go('a lost fight',wild);await go('running away',{kind:'wild',team:[['isopod',20]]},turns(2));await go('an escape',wild);
    rule(seen.every(s=>s.at===0),'it is empty at the start of every fight',seen.filter(s=>s.at).map(s=>`after ${s.what}: ${s.at}`).join(', '));rule(seen.filter(s=>s.end>0).length>=5&&seen.some(s=>s.how.lost)&&seen.some(s=>s.how.ran),'and that was tested with something in it, after winning, losing and running away',seen.map(s=>s.what+' '+Math.round(s.end)+(s.how.win?' won':s.how.ran?' ran':' lost')).join(', '));
    await go('Margo',Object.assign({hum:75},wild));await go('Margo',wild);const[a,b]=seen.slice(-2);rule(a.at===75&&b.at===0,'a story can start one fight with some in it, and only that one');rule(!SAVEDHUM.length,'nothing in the game keeps it in the save',SAVEDHUM.join(', '));}
  head('THE EIGHT BADGE FIGHTS');
  {const{BADGES,AGAIN,CHAPTERS}=BOSS,all={},name=i=>BUGS[i]?i:'?'+i;
    for(const b of BADGES){const text=BOSS.fightOf(b.file,b.name,b.n),ts=BOSS.teams(text);all[b.crest]=ts;
      rule(ts.every(t=>t.length===b.bugs),`${b.crest}: ${b.name} brings ${b.bugs} bugs`,ts.map(t=>t.length).join(' '));
      const bad=[];for(const t of ts){if(t.some(e=>!DEX.includes(e[0])))bad.push('nobody knows '+t.map(e=>name(e[0])).join(' '));if(t.some(e=>e[1]>=t[t.length-1][1]&&e!==t[t.length-1]))bad.push('the last is not the best');if(new Set(t.map(e=>BUGS[e[0]].type)).size<3)bad.push('fewer than three types');for(const e of t){const g=BUGS[e[0]].evo;if(g&&e[1]>=g[0])bad.push(`a ${e[0]} of ${e[1]} would have grown up at ${g[0]}`);}for(const T0 of T)if(t.every(e=>beats(T0,BUGS[e[0]].type)))bad.push(T0+' beats them all');const m=BOSS.moments(text,t);let at=0;for(const x of b.moments)if(x===m[at])at++;if(at<m.length)bad.push(`its moments belong to ${m.join(' ')}, not ${b.moments.join(' ')}`);}
      rule(!bad.length,`${b.crest}: the best comes last, no type beats them all, nobody is too old for a baby, every scripted moment has its bug`,bad.join(', '));}
    const moved=BADGES.filter(b=>String(all[b.crest].map(t=>t[0][0]+t[0][1]))!==String(b.was)).map(b=>b.crest+': '+all[b.crest].map(t=>t[0][0]+t[0][1]));rule(!moved.length,'the first bug is the one it always was, so the help for lost fights in old saves still counts',moved.join(', '));
    {const left=(boss,tries)=>Math.round(100*new Fight({kind:'trainer',boss,tries,team:[['stag',60]]}).foes[0].scale),n=[0,1,3,5,9],a=n.map(k=>left(true,k)),b=n.map(k=>left(false,k));rule(String(a)==='100,90,70,50,30'&&String(b)==='100,90,70,70,70','every fight you lose makes the next try easier, against a boss up to seven times',`health after ${n.join(', ')} losses: boss ${a.join(' ')}%, others ${b.join(' ')}%`);}
    const weak=[];for(const a of AGAIN){const first=all[a.crest][0],lad=a.who?new Function('return '+BOSS.ladder(a.who))().map(i=>[i,60]):BOSS.teams(BOSS.fightOf(a.file,a.name,0),a.l)[0],min=t=>Math.min(...t.map(e=>e[1])),max=t=>Math.max(...t.map(e=>e[1]));if(lad.length<first.length&&!a.bye)weak.push(`${a.who||a.name}: ${lad.length} bugs, ${first.length} the first time`);if(min(lad)<min(first)||max(lad)<max(first))weak.push(`${a.who||a.name}: lower level than the first time`);}
    rule(!weak.length,'whoever comes back brings as many bugs as the first time (but for a goodbye), and no lower level',weak.join(', '));
    const known=[...BADGES,...AGAIN.filter(a=>a.file)],lost=[];for(const n of new Set(BADGES.map(b=>b.name)))for(const f of CHAPTERS){const k=BOSS.src(f).split(`s.battle({name:'${n}'`).length-1,w=known.filter(b=>b.file===f&&b.name===n).length;if(k!==w)lost.push(`${n} fights ${k} times in ${f}.js, bosses.js knows ${w}`);}
    rule(!lost.length,'tools/bosses.js knows every fight against one of the eight',lost.join(', '));}
  head('SAVES');
  const but=(a,b)=>[...a.bugs.filter(i=>!b.bugs.includes(i)),...a.moves.filter(i=>!b.moves.includes(i))],fresh=but(HAVE,LIST),gone=but(LIST,HAVE);
  const which=fresh.slice(0,8).join(', '),raised=SAVE_V>LIST.v;rule(!fresh.length||raised,'a new bug or move comes with a new SAVE_V',raised||!fresh.length?'':'raise SAVE_V, then update tools/savelist.json: '+which);
  rule(SAVE_V===LIST.v,'tools/savelist.json is up to date',`SAVE_V is ${SAVE_V}, the list is for ${LIST.v}`+(raised&&fresh.length?'. New: '+which:''));
  rule(!gone.length,'no bug or move has disappeared, because old saves have them',gone.slice(0,8).join(', '));
  const get=Store.getItem,from=d=>{Store.getItem=k=>k===SAVE_KEY+0?JSON.stringify(d):null;const ok=Save.load(0),w=[ok,G.who,G.name,Save.card(d).who];Store.getItem=get;return w.join(' ');},old=JSON.parse(JSON.stringify(freshState()));old.name='CODY';delete old.who;
  rule(from(old)==='true guy CODY guy','a save from before there was a choice stays the guy',from(old));rule(from(Object.assign({},old,{who:'girl'}))==='true girl CODY girl','a save remembers the girl, and so does its card');
  const ask=d=>Save.card(d).nobody,older=Legacy.convert({saveName:'MIA',loadout:['stag'],storage:[]});
  rule(ask(old)&&!ask(Object.assign({},old,{who:'guy'}))&&!ask(Object.assign({},old,{quest:'c3'}))&&!ask(Object.assign({},old,{flags:{gameDone:1}}))&&ask(older),'who you are is asked for a save in which nothing has happened yet, one from the very first game too, and only if nobody was asked yet');
  console.log(wrong?`\n${wrong} rule(s) broken.`:'\nEverything makes sense.');return wrong;
}})()`,ctx).then(n=>process.exit(n?1:0),e=>{console.error(e);process.exit(2);});
