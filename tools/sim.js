// tools/sim.js — battle balance in numbers. Runs the real rules (js/battle/rules.js) without a screen.
//   node tools/sim.js            everything
//   node tools/sim.js data|fights|badges|hum|species|moves|xp   one section
//   node tools/sim.js badges 400 dune                just one badge fight (by its crest)
//   node tools/sim.js fights 2000                    more fights per row
// Counts the first hundred plus the twelve you catch on a line (WATER_BUGS). "species" lists those twelve on their own, with their place among everybody.
const vm=require('vm'),fs=require('fs'),path=require('path');
const ctx=vm.createContext({console,localStorage:{getItem:()=>null},setTimeout,location:{protocol:'https:'},navigator:{},document:{addEventListener(){}},addEventListener(){}});ctx.window=ctx;
for(const f of['core/app','core/util','core/state','data/bugs','data/moves','data/items','battle/rules'])
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8'),ctx,{filename:f+'.js'});
const section=process.argv[2]||'all',N=+process.argv[3]||400,{BADGES,fightOf,partyOf}=require('./bosses.js');ctx.partyOf=partyOf;ctx.BADGES=BADGES.map(b=>Object.assign({text:fightOf(b.file,b.name,b.n)},b));ctx.ONLY=process.argv[4];

vm.runInContext(`(${async function(section,N){
  // ── repeatable dice ──
  Math.random=seeded(20240607);for(const id of WATER_BUGS)if(!DEX.includes(id))DEX.push(id);
  const pct=x=>(100*x).toFixed(0).padStart(3)+'%',avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),out=s=>console.log(s),head=s=>out('\n── '+s+' '+'─'.repeat(Math.max(0,70-s.length)));

  // ── a player who reads the arrows but isn't a machine ──
  const SKILL={off:{good:0,perfect:0},casual:{good:.5,perfect:.15},sharp:{good:.45,perfect:.45}};
  const matchup=(f,foe)=>typeMult(f.type,foe.type)/typeMult(foe.type,f.type)*(.4+.6*f.hp/f.max)*f.lv;
  function player(skill,o={}){
    const S=SKILL[skill],grade=()=>{const r=Math.random();return r<S.perfect?'perfect':r<S.perfect+S.good?'good':null;};
    const v={
      items:Object.assign({},o.items?{honey:3,jelly:1}:{},o.bag),log:null,used:0,api:()=>({say(){},msg(){},wait(){},shake(){},flash(){},sfx(){},music(){},bg(){},quiet(){},burst(){}}),
      choose(F){
        if(F.hum>=100&&F.d.hp>F.d.max*.35)return{k:'burst'};
        if(F.a.hp<F.a.max*.35&&F.d.hp>F.d.max*.4){const it=['berry','honey','nectar'].filter(i=>v.items[i]>0).sort((a,b)=>(ITEMS[b].heal>=F.a.max*.6)-(ITEMS[a].heal>=F.a.max*.6)||ITEMS[a].heal-ITEMS[b].heal)[0];if(it){v.items[it]--;v.used++;return{k:'item',item:it,f:F.a};}}
        const m=chance(.85)?Rules.best(F.a,F.d):Rules.pick(F.a,F.d,0);if(v.log)v.log[m.name]=(v.log[m.name]||0)+1;return{k:'move',m};
      },
      strike:({ally})=>ally?null:grade(),
      next:F=>F.bench.sort((a,b)=>matchup(b,F.d)-matchup(a,F.d))[0],
      offer(F,n){const b=F.bench.sort((x,y)=>matchup(y,n)-matchup(x,n))[0];return b&&matchup(b,n)>matchup(F.a,n)*1.25?b:null;},
      learn(b,m){const p=x=>MOVES[x].p*Rules.hits(MOVES[x])||45,worst=b.moves.map((x,i)=>[p(x),i]).sort((x,y)=>x[0]-y[0])[0];return p(m)>worst[0]?worst[1]:-1;},
    };
    return new Proxy(v,{get:(t,k)=>k in t?t[k]:()=>undefined});
  }
  const party=list=>{G=freshState();G.flags.humTold=true;G.party=list.map(([id,lv,p])=>newBug(id,lv,p));};
  async function fight(mine,o,skill,extra={}){if(mine)party(mine);const v=player(skill,extra);v.log=extra.log;for(const[k,n]of Object.entries(v.items))addItem(k,n);const lvs=()=>avg(G.party.map(b=>b.lv+b.xp/xpNext(b.lv))),was=lvs(),F=new Fight(o),r=await F.run(v);return{win:!!r.win,turns:F.turn,full:F.filled||0,used:v.used,up:lvs()-was,left:F.mine.filter(f=>f.hp>0).length,F};}
  async function rate(mine,o,skill,extra){let w=0;const t=[];for(let i=0;i<N;i++){const r=await fight(mine(),o(),skill,extra);if(r.win)w++;t.push(r.turns);}return{win:w/N,turns:avg(t)};}

  // ── who you could plausibly have, and whom you'd meet, chapter by chapter ──
  const CH=[
    {n:1,lv:[5,9],pool:['firefly','ambush','strider','bee','stinkbug','worm','cricket','ladylarva','monarch'],foes:['ladylarva','cricket','bee','stinkbug','worm'],boss:['stinkbug','worm','stag']},
    {n:2,lv:[9,14],pool:['firefly','ambush','strider','stag','monarch','backswim','whirligig','boatman','worm'],foes:['whirligig','boatman','larva','backswim','mosquito','caddis'],boss:['caddis','diver','waterbug']},
    {n:3,lv:[14,19],pool:['stag','strider','monarch','waterbug','fungus','mosquitoad','carrion','slug'],foes:['slug','carrion','fungus','millipede','shroomfly'],boss:['shroomfly','slug','fungus','millipede']},
    {n:4,lv:[19,22],pool:['stag','waterbug','monarch','fungus','mosquitoad','luna','treehopper'],foes:['tentcat','treehopper','luna','cicada'],boss:['tentcat','elephant','cicada']},
    {n:5,lv:[22,26],pool:['stag','waterbug','monarch','hornet','fungus','elephant','luna'],foes:['yellowjacket','honeybee','crabspider','hornet'],boss:['honeybee','crabspider','hawkmoth','queenbee']},
    {n:6,lv:[26,29],pool:['stag','dragonfly','hornet','waterbug','fungus','elephant'],foes:['radiocockroach','fruitfly','cyberant'],boss:['fruitfly','radiocockroach','cyberant']},
    {n:7,lv:[29,33],pool:['hercules','dragonfly','hornet','waterbug','beanmoth','fungus'],foes:['dlocust','darkbeetle','desertant','scorpion','camelspider'],boss:['desertant','camelspider','scorpion','antlion']},
    {n:8,lv:[33,38],pool:['hercules','dragonfly','scorpion','waterbug','beanmoth','antlion'],foes:['cockroach','silverfish','housefly','jumper','termite','drainfly'],boss:['jumper','elephant','rhino','hercules']},
    {n:9,lv:[38,42],pool:['hercules','dragonfly','scorpion','waterbug','beanmoth','antlionfly','fungus'],foes:['bedbug','centipede','clothesmoth','housefly','hornet'],boss:['centipede','silverfish','quietmite','luna','nullmoth']},
    {n:10,lv:[42,46],pool:['hercules','dragonfly','bullet','waterbug','beanmoth','antlion'],foes:['armyant','weaver','leafcutter','bombardier','mantis'],boss:['leafcutter','armyant','weaver','bullet','antqueen']},
    {n:12,lv:[49,53],pool:['hercules','dragonfly','bullet','waterbug','beanmoth','trapdoor'],foes:['stamptick','mimic','cometfly','tardigrade'],boss:['cometfly','mimic','stamptick','holebeetle']},
    {n:14,lv:[53,56],pool:['hercules','dragonfly','bullet','waterbug','beanmoth','trapdoor'],foes:['stamptick','mimic','nullmoth'],boss:['stamptick','mimic','nullmoth','redtape']},
  ];
  const some=(a,n)=>{const b=[...a],r=[];while(r.length<n&&b.length)r.push(b.splice(rint(0,b.length-1),1)[0]);return r;};
  const team=(c,lv)=>{const n=c.n===1?rint(3,4):rint(4,6);return some(c.pool,n).map((id,i)=>[id,Math.max(3,lv-(i>1?1:0)-(i>3?1:0))]);};

  if(section==='all'||section==='data'){
    head('DATA');const used=new Set(),bad=[];
    for(const id of DEX){const L=LEARN[id];if(!L){bad.push(id+': no learnset');continue;}const type=BUGS[id].type;L.forEach(([l,m],i)=>{used.add(m);if(!MOVES[m])bad.push(id+': unknown '+m);if(i&&L[i-1][0]>l)bad.push(id+': levels out of order at '+m);});
      if(L.length<5||L.length>11)bad.push(id+': '+L.length+' moves');if(!L.some(([,m])=>MOVES[m]&&MOVES[m].t!==type))bad.push(id+': no off-type move');
      for(let l=5;l<=60;l++){const ms=movesAt(id,l).map(m=>MOVES[m]),hit=ms.filter(m=>m&&m.p).length;if(hit<Math.min(2,ms.length-1))bad.push(`${id} Lv${l}: only ${hit} attack(s): ${ms.map(m=>m.name)}`);}}
    for(const m in MOVES)if(!used.has(m))bad.push('nobody learns '+m);
    out(`${Object.keys(MOVES).length} moves, ${DEX.length} learnsets. `+(bad.length?'Problems:\n  '+[...new Set(bad)].join('\n  '):'No problems.'));
    const per={};for(const m of Object.values(MOVES))per[m.t]=(per[m.t]||0)+1;out(JSON.stringify(per));
  }

  if(section==='all'||section==='fights'){
    head('WIN RATES (rows: chapter; levels: party → foe)');
    out('  Timing: off = never presses, casual = 50% good 15% perfect, sharp = 45/45. +items = 3 honey jars.\n');
    out(' ch  level   trainers: off casual turns │ boss: off  casual turns  sharp  casual+items  2nd try');
    for(const c of CH){
      const mid=Math.round((c.lv[0]+c.lv[1])/2),end=c.lv[1],nT=c.n===1?[1,2]:c.n<8?[2,3]:[3,4];
      const tr=()=>({kind:'trainer',team:some(c.foes,rint(...nT)).map(id=>[id,mid-rint(0,2)])});
      const bs=tries=>()=>({kind:'trainer',boss:true,tries,team:c.boss.map((id,i,a)=>[id,end-1+(i===a.length-1?2:0)])});
      const mt=()=>team(c,mid),mb=()=>team(c,end);
      const a=await rate(mt,tr,'off'),b=await rate(mt,tr,'casual'),d=await rate(mb,bs(0),'off'),e=await rate(mb,bs(0),'casual'),f=await rate(mb,bs(0),'sharp'),g=await rate(mb,bs(0),'casual',{items:true}),h=await rate(mb,bs(1),'casual');
      out(`${String(c.n).padStart(3)}  ${String(mid).padStart(2)}/${String(end).padStart(2)}         ${pct(a.win)}  ${pct(b.win)}  ${b.turns.toFixed(1).padStart(4)}  │     ${pct(d.win)}   ${pct(e.win)}  ${e.turns.toFixed(1).padStart(4)}   ${pct(f.win)}      ${pct(g.win)}        ${pct(h.win)}`);
    }
  }

  // ── the eight badge fights, exactly as the chapters have them, scripted moments included ──
  Fight.prototype.addHum=(add=>function(n){const was=this.hum;add.call(this,n);if(was<100&&this.hum>=100)this.filled=(this.filled||0)+1;})(Fight.prototype.addHum);
  /** The options of a fight, from its source text. Names it doesn't know (who is talking, mostly) are just words here. */
  const known={flag:()=>0,has:()=>0,R:()=>0,c1_fit:(...l)=>l[['firefly','ambush','strider'].indexOf(START)]};let START='firefly';
  const read=t=>new Function('env',`with(env)return (${t})`)(new Proxy({},{has:(_,k)=>typeof k==='string'&&(k in known||!(k in globalThis)&&k!=='BUGS'),get:(_,k)=>known[k]||k}));
  if(section==='all'||section==='badges'){
    head('THE EIGHT BADGE FIGHTS, first try, with the team from tools/bosses.js (each starter once)');
    out('  (tries) = how often somebody who never presses has to come back, with the help for every loss; best alone = your best single bug against all of them, with the same bag; caught = a team of five or six you could have caught by then, casual / sharp\n');
    out(' crest   bugs  levels              off (tries)  casual  sharp   turns  bugs left  items  HUM full   levels won   each starter     caught       best alone       types that beat most of them');
    for(const b of BADGES){if(ONLY&&b.crest!==ONLY)continue;
      const S=['firefly','ambush','strider'],sum={off:[],casual:[],sharp:[]},per=[],tu=[],le=[],it=[],fu=[],up=[],tries=[],n=Math.ceil(N/3);let o;
      for(START of S){o=read(b.text);const mine=()=>partyOf(b,START);
        for(let i=0;i<n;i++){let k=0;for(;;){const r=await fight(k?null:mine(),Object.assign({kind:'trainer',tries:k},read(b.text)),'off',{bag:k?null:b.bag});k++;if(r.win||k>=12)break;healParty();}tries.push(k);}
        for(const k in sum){let w=0;for(let i=0;i<n;i++){const r=await fight(mine(),Object.assign({kind:'trainer'},read(b.text)),k,{bag:b.bag});if(r.win)w++;if(k==='casual'){tu.push(r.turns);le.push(r.left);it.push(r.used);fu.push(r.full);if(r.win)up.push(r.up);}}sum[k].push(w/n);}
        per.push(sum.casual[sum.casual.length-1]);}
      START='firefly';o=read(b.text);const c=CH.find(x=>x.n===b.ch),pool=[];for(const k of['casual','sharp']){let w=0;for(let i=0;i<n;i++)if((await fight(team(c,partyOf(b,'firefly')[0][1]),Object.assign({kind:'trainer'},read(b.text)),k,{bag:b.bag})).win)w++;pool.push(w/n);}
      const lv=partyOf(b,'firefly')[0][1],solo=[];for(const real of new Set(S.concat(...S.map(s=>partyOf(b,s).map(t=>t[0]))))){let w=0;for(let i=0;i<40;i++)if((await fight([[real,lv]],Object.assign({kind:'trainer'},read(b.text)),'casual',{bag:b.bag})).win)w++;solo.push([real,w/40]);}
      solo.sort((x,y)=>y[1]-x[1]);const T=Object.keys(TYPES).map(t=>[t,o.team.filter(e=>TYPES[t].strong.includes(BUGS[e[0]].type)).length]).sort((x,y)=>y[1]-x[1]).slice(0,3).map(e=>e.join(' ')).join(', ');
      out(` ${b.crest.padEnd(8)} ${o.team.length}   ${o.team.map(e=>e[1]).join(' ').padEnd(18)} ${pct(avg(sum.off))} (${avg(tries).toFixed(1)})   ${pct(avg(sum.casual))}   ${pct(avg(sum.sharp))}   ${avg(tu).toFixed(1).padStart(4)}   ${avg(le).toFixed(1)} of ${partyOf(b,'firefly').length}   ${avg(it).toFixed(1)}    ${avg(fu).toFixed(2)}      ${avg(up).toFixed(1)}       ${per.map(pct).join(' ')}   ${pool.map(pct).join(' ')}   ${solo[0][0]} ${pct(solo[0][1])}   ${T}`);
    }
  }
  if(section==='all'||section==='hum'){
    head('HOW OFTEN THE HUM METER FILLS in one fight (casual player, every fight starts empty)');
    out(' ch   wild    trainer with 1 bug   2     3     4    badge fight');
    const all=[[],[],[],[],[],[]];for(const c of CH){const mid=Math.round((c.lv[0]+c.lv[1])/2),r=[],b=BADGES.find(x=>x.ch===c.n);
      for(const k of[0,1,2,3,4]){const f=[];for(let i=0;i<N;i++)f.push((await fight(team(c,mid),{kind:k?'trainer':'wild',team:some(c.foes.concat(c.foes),k||1).map(id=>[id,mid-rint(0,k?2:3)])},'casual')).full);r.push(avg(f));all[k].push(avg(f));}
      if(b){const f=[];for(let i=0;i<N;i++)f.push((await fight(partyOf(b,'firefly'),Object.assign({kind:'trainer'},read(b.text)),'casual',{bag:b.bag})).full);r.push(avg(f));all[5].push(avg(f));}
      out(`${String(c.n).padStart(3)}   ${r.map(x=>x.toFixed(2)).join('    ')}`);}
    out(`all   ${all.map(x=>avg(x).toFixed(2)).join('    ')}`);
  }

  if(section==='all'||section==='species'){
    head('SPECIES: one on one at level 12, 30 and 50 (win % against everyone)');
    const res={};for(const lv of[12,30,50]){for(const id of DEX){let w=0,t=0,n=0;for(let k=0;k<Math.max(100,N/2);k++){const foe=pick(DEX);const r=await fight([[id,lv]],{kind:'trainer',team:[[foe,lv]]},'off');w+=r.win?1:0;t+=r.turns;n++;}(res[id]=res[id]||{})[lv]=[w/n,t/n];}}
    const rows=Object.entries(res).filter(([id])=>id!=='king').sort((a,b)=>b[1][30][0]-a[1][30][0]);const show=([id,r])=>`${id.padEnd(15)} ${[12,30,50].map(l=>pct(r[l][0])).join(' ')}   ${r[30][1].toFixed(1)} turns`;
    out('  strongest\n    '+rows.slice(0,14).map(show).join('\n    '));out('  best at 12: '+Object.entries(res).sort((a,b)=>b[1][12][0]-a[1][12][0]).slice(0,10).map(([id,r])=>id+pct(r[12][0])).join(' · '));
    out('  starters:\n    '+rows.filter(([id])=>BUGS[id].starter).map(show).join('\n    '));out('  weakest\n    '+rows.slice(-12).map(show).join('\n    '));
    const place=(id,l)=>Object.keys(res).filter(o=>o!=='king'&&res[o][l][0]>res[id][l][0]).length+1;
    out(`  caught on a line (and place out of ${rows.length} at 12, 30, 50):\n    `+rows.filter(([id])=>WATER_BUGS.includes(id)).map(r=>show(r)+'   place '+[12,30,50].map(l=>String(place(r[0],l)).padStart(3)).join(' ')).join('\n    '));
    for(const l of[12,30,50])out(`  mean length at ${l}: ${avg(rows.map(r=>r[1][l][1])).toFixed(1)} turns`);
  }

  if(section==='all'||section==='moves'){
    head('MOVES: how often a sensible player picks each (share of all turns, levels 10–55)');
    const log={};for(let k=0;k<N*6;k++){const lv=rint(10,55),ids=some(DEX,4);await fight(ids.map(i=>[i,lv]),{kind:'trainer',team:some(DEX,3).map(i=>[i,lv])},'casual',{log});}
    const tot=Object.values(log).reduce((a,b)=>a+b,0),r=Object.entries(log).sort((a,b)=>b[1]-a[1]);
    out('  most:  '+r.slice(0,12).map(([m,n])=>`${m} ${(100*n/tot).toFixed(1)}%`).join(' · '));out('  least: '+r.slice(-12).map(([m,n])=>`${m} ${(100*n/tot).toFixed(2)}%`).join(' · '));
    out('  never: '+(Object.keys(MOVES).filter(m=>!log[m]).join(', ')||'none'));
  }

  if(section==='all'||section==='xp'){
    head('XP PACING: 6–9 required fights and about 6 wild ones per chapter');
    out(' ch   target      lead bug   party average');
    const sum={};for(let k=0;k<Math.max(20,N/10);k++){
      G=freshState();G.party=[newBug('firefly',5)];
      for(const c of CH.concat([{n:11,lv:[46,49],pool:['trapdoor'],foes:['glowworm','watchbeetle','molecricket','velvetworm'],boss:['trapdoor','velvetworm','king']}]).sort((a,b)=>a.n-b.n)){
        const plan=[];for(let i=0,n=rint(5,8);i<n;i++)plan.push('t');for(let i=0;i<6;i++)plan.push('w');plan.sort(()=>Math.random()-.5);plan.push('b');
        plan.forEach((kind,i)=>{
          const at=lerp(c.lv[0],c.lv[1],(i+1)/plan.length),nT=c.n===1?[1,2]:c.n<8?[2,3]:[3,4];
          const foes=kind==='b'?c.boss.map((id,j,a)=>[id,c.lv[1]-1+(j===a.length-1?2:0)]):kind==='w'?[[pick(c.foes),Math.round(at-rint(0,3))]]:some(c.foes,rint(...nT)).map(id=>[id,Math.round(at-rint(0,2))]);
          // One bug leads; two of the party get to fight each time.
          for(const[id,lv]of foes)G.party.forEach((b,j)=>{const r=giveXP(b,Rules.xp({id,lv:Math.max(2,lv)},b,{trainer:kind!=='w',fought:j===0||j===1+i%Math.max(1,G.party.length-1)}));if(r.evo)b.id=r.evo;});
          if(kind==='w'&&G.party.length<Math.min(6,2+c.n)&&i%2)G.party.push(newBug(pick(c.pool),Math.max(3,Math.round(at)-2)));
        });
        const s=sum[c.n]=sum[c.n]||{t:c.lv,lead:[],all:[]};s.lead.push(G.party[0].lv);s.all.push(avg(G.party.map(b=>b.lv)));
      }}
    for(const n in sum)out(`${n.padStart(3)}   ${sum[n].t[0]} → ${sum[n].t[1]}`.padEnd(18)+`${avg(sum[n].lead).toFixed(1).padStart(6)}  ${avg(sum[n].all).toFixed(1).padStart(12)}`);
  }
}})(${JSON.stringify(section)},${N})`,ctx).catch(e=>{console.error(e);process.exit(1);});
