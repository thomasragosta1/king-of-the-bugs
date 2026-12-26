// Tries out crumb fishing (js/world/fishing.js) at every water in the game, the way a player would.
//   the lists   every water, thing, species, level and condition makes sense, and everything can really be had somewhere you can walk to
//   the casts   at one spot of every water, frame by frame: in time, too late, too early, B, walking off, put it back, taps only;
//               and afterwards nothing may be stuck: you can walk, open the menu, and leave the map
//   the shallows   wild bugs that swim are only ever in shallow water, the others never
//   the pull    a big one comes out by holding A, tapping A, tapping the picture and holding a finger on it
//   the coins   what a cast is worth on average (nobody should get rich, nobody should get nothing)
//   node tools/fishing.js [--only murkypond,high_edge] [--coins] [--shots dir]      exit code 1 if anything is wrong
//     --coins prints what bites where, --shots saves a picture of every spot with the crumb in the water
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');const A={};process.argv.slice(2).forEach((a,i,l)=>{if(a.startsWith('--'))A[a.slice(2)]=l[i+1]&&!l[i+1].startsWith('--')?l[i+1]:true;});
/** Maps with water you can reach, but no water table, and why that is right */
/** Maps with wild bugs that swim and no shallow water for them, and why that is right */
const NO_SHALLOWS={moon:'tardigrades, and there is no water up there'};
const NO_TABLE={hollow_past:'a memory: you are six, and nobody has invented the crumb rod yet',everywhere:'you are the pillbug here'};
/** What is only there while the story needs it: the state to look at a map in, first one that lets you fish. */
const STAGES=[['after the end',{flags:{gameDone:1,chapter:14,c2_done:1,c2_raced:1,contest_done:1,po_pc_done:1}}],['chapter 10',{quest:'c10',flags:{chapter:10,c2_done:1,c2_raced:1}}],['chapter 7',{quest:'c7',flags:{chapter:7,c2_done:1,c2_raced:1}}],['chapter 2',{quest:'c2',flags:{chapter:2}}]];

// ── helpers that live in the page ───────────────────────────
function helpers([STAGES]){
  const W=World,at=(x,y)=>x+','+y;
  window.F_={
    /** A game in the middle of it, standing on a map with the rod */
    async start(map,stage=0,o={}){Test.fast=false;Test.winAll=true;const s=STAGES[stage][1];await Test.start(Object.assign({map,quest:s.quest,flags:Object.assign({firstCatch:1,metPip:1,humTold:1,plunk_met:1,plunk_done:1},s.flags),party:[['stag',50],['bee',50]],items:{crumbrod:1}},o));Opts.timing=true;Input.mode='keys';Input.releaseAll();Input.hold=Input.tap=null;W.ents=W.ents.filter(e=>e.kind!=='bug');G.rest={map:'mosswick',x:MAPS.mosswick.start[0],y:MAPS.mosswick.start[1],dir:'down'};},
    /** Every tile you can stand on, coming in by any gate, door or road */
    reach(){const m=W.map,seen=new Set(),q=[];for(const p of[m.start,...Object.values(m.gates||{}),...Object.values(MAPS).flatMap(o=>exitsOf(o).filter(e=>e.to===m.id&&e.at).map(e=>arrival(m.id,e.at)))])if(p&&W.inside(p[0],p[1])&&!seen.has(at(...p))){seen.add(at(...p));q.push(p);}
      for(let i=0;i<q.length;i++){const[x,y]=q[i];for(const d of DIRN){const u=x+DIRS[d][0],v=y+DIRS[d][1];if(seen.has(at(u,v))||!W.ground(u,v)||W.kind(u,v)==='ledge'&&d!=='down')continue;seen.add(at(u,v));q.push([u,v]);}}return q;},
    /** Where to stand for this water, and what to look at: {x,y,d,hole}. The one with the most room around it */
    spot(w){const R=this.reach(),ok=(x,y)=>W.free(x,y,W.player)&&!W.exitAt(x,y);let best=null,top=-1;
      const look=(x,y,d,hole)=>{if(!ok(x,y))return;W.place(W.player,x,y);W.player.dir=d;const t=W.findTarget();if(hole?!t||t.obj!==hole:!!t)return;const room=DIRN.filter(e=>e!==d&&ok(x+DIRS[e][0],y+DIRS[e][1])).length;if(room>top){top=room;best={x,y,d,hole};}};
      if(w.dry){for(const o of W.objs)if(o.o.water===w.id||o.type==='fi_threads'&&w.id==='high_edge')for(const[x,y]of R)for(const d of DIRN){const u=x+DIRS[d][0],v=y+DIRS[d][1];if(u>=o.x&&v>=o.y&&u<o.x+o.w&&v<o.y+o.h&&!(x>=o.x&&y>=o.y&&x<o.x+o.w&&y<o.y+o.h))look(x,y,d,o);}}
      else for(const[x,y]of R){for(const d of DIRN)if(Fish.line(x,y,d).length)look(x,y,d);if(top===3)break;}
      return best;},
    stand(s){W.place(W.player,s.x,s.y);W.player.dir=s.d;W.ents=W.ents.filter(e=>e.kind!=='bug');W.spawnWild=()=>{};Happen.start=()=>false;Fish.last=-99;},   // a bug that wanders by, or something odd in the sky, would get the press
    idle:()=>Script.running===0&&!Dialog.active&&!Fish.now&&Scenes.is('world'),
    async until(f,max=1500){for(let i=0;i<max;i++){if(f())return true;await Test.run(1,false);}return false;},
    async tapAt(x,y){Input.mode='touch';Input.tap={x,y};await Test.run(1,false);},
    async key(b){Input.press(b,'keys');await Test.run(1,false);Input.release(b);await Test.run(1,false);},
    /** Nothing left over: you can walk, and the menu opens */
    async alive(){const quiet=async n=>{for(let i=0;i<n&&!this.idle();i++){await Test.run(1,false);if(Dialog.active&&i%6===5)await this.key('a');}return this.idle();};   // whatever somebody still has to say
      if(!await quiet(1500))return'stuck: '+JSON.stringify(Test.where())+' cast '+(Fish.now&&Fish.now.st);const p=W.player,x=p.x,y=p.y,d=DIRN.find(d=>W.free(x+DIRS[d][0],y+DIRS[d][1],p,d)&&!W.exitAt(x+DIRS[d][0],y+DIRS[d][1]));
      if(d){Input.press(d,'keys');await Test.run(3,false);Input.release(d);await Test.run(16,false);if(p.x===x&&p.y===y&&!Script.running)return'cannot walk afterwards';if(!await quiet(1500))return'stuck after one step: '+JSON.stringify(Test.where());}
      Input.press('start','keys');await Test.run(1,false);Input.release('start');await Test.run(2,false);if(!Scenes.is('menu'))return'the menu does not open afterwards';Scenes.pop();await Test.run(3,false);return'';},
    /** One cast. o.how: 'hit' | 'late' | 'early' (once) | 'scare' (twice) | 'b' or 'walk' with o.when a state. o.taps: only taps. Returns what is wrong, or ''. */
    async cast(s,what,o={}){
      const press=()=>o.taps?this.tapAt(240,120):this.key('a'),say=[],L=Fish.log(),before=JSON.stringify(L.got[what.id]||0);this.stand(s);Fish.what=()=>Object.assign({},what);Scenes.fights=[];Scenes.next=o.end||{win:true};
      if(o.from){W.place(W.player,o.from[0],o.from[1]);const t=s.hole?[s.hole.x+(s.hole.w-1)/2,s.hole.y+(s.hole.h-1)/2]:o.water;W.snapCam();await Test.run(1,false);await this.tapAt((t[0]*TS+8-W.cam.x)*2,(t[1]*TS+8-W.cam.y)*2);}
      else await this.key('a');
      if(!await this.until(()=>Fish.now,400))return(o.taps?'a tap on it':'A')+' does not cast (prompt: '+W.findPrompt()+')';
      const st=x=>()=>!Fish.now||Fish.now.st===x&&Fish.now.t>=(o.after||6);let sh=o.shot;
      const see=async x=>{if(!await this.until(st(x)))return false;Main.draw();if(sh&&x==='bite'){sh=0;await window.shot(o.shot);}return !!Fish.now;};
      if(o.how==='b'||o.how==='walk'){if(o.when==='pull'){if(!await see('bite'))return'no bite';await press();}if(o.when==='bite')o.after=14;if(!await see(o.when))return'never got to "'+o.when+'"';
        const d=DIRN.find(d=>d!==s.d&&W.free(s.x+DIRS[d][0],s.y+DIRS[d][1],W.player,d))||DIRN.find(d=>d!==s.d);await this.key(o.how==='b'?'b':d);if(!await this.until(()=>!Fish.now,90))return(o.how==='b'?'B':'walking off')+' does not stop it in "'+o.when+'"';
        if(JSON.stringify(L.got[what.id]||0)!==before)return'it counts as caught, though you stopped';return this.alive();}
      if(o.how==='early'||o.how==='scare'){for(let i=0;i<(o.how==='scare'?2:1);i++){if(!await see('near'))return'nothing comes near';await press();if(i===0&&(!Fish.float||Fish.float.text!=='Too early!'))return'pulling too early says nothing';}
        if(o.how==='scare'){if(!await this.until(()=>!Fish.now,200))return'scared twice, and it still does not leave';if(JSON.stringify(L.got[what.id]||0)!==before)return'scared away, and it counts as caught';return this.alive();}}
      if(!await see('bite'))return'no bite';
      if(o.how==='late'){if(!await this.until(()=>!Fish.now,300))return'too late, and the line never comes back';if(JSON.stringify(L.got[what.id]||0)!==before)return'too late, and it counts as caught';if(L.row)return'too late, and the row goes on';return this.alive();}
      await press();if(Fish.now&&Fish.now.need){if(Fish.now.st!=='pull')return'a big one that needs no pulling';for(let i=0;i<60&&Fish.now&&Fish.now.st==='pull';i++){await Test.run(7,false);Main.draw();await press();}}
      let pages=0;for(let i=0;i<900&&!this.idle();i++){if(Dialog.active&&!Dialog.active.seen){Dialog.active.seen=1;say.push(Dialog.active.pages.map(l=>l.join(' ')).join(' / '));Main.draw();if(Dialog.active.pages.length>pages)pages=Dialog.active.pages.length;}
        if(Dialog.active&&Dialog.active.choices&&Dialog.active.n>=Dialog.len(Dialog.active)&&Dialog.active.i>=Dialog.active.pages.length-1){await Test.run(18,false);if(!o.taps){if(o.back)await this.key('down');await this.key('a');continue;}if(o.taps){Main.draw();const r=Dialog.active.rects[o.back?1:0];await this.tapAt(r[0]+r[2]/2,r[1]+r[3]/2);continue;}}
        if(i%4===3)await press();else await Test.run(1,false);}
      if(!this.idle())return'never ends: '+JSON.stringify(Test.where());
      if(what.k==='bug'){const g=L.got[what.id],n=before==='0'?1:JSON.parse(before).n+1;if(!g||g.n!==n)return'caught, and not in the log';if(!(g.best>0))return'no size';if(!say.some(t=>t.includes(BUGS[what.id].name)))return'nobody says what it is: '+say.join(' | ');
        if(!!Scenes.fights.length===!!o.back)return o.back?'put back, and it fights anyway':'no fight';}
      else if(what.k==='thing'?!L.things[what.id]:!hasItem(what.id))return'pulled out, and you do not have it';
      return this.alive();},
  };
  // a fight is over at once, with the result the test wants
  const push=Scenes.push;Scenes.fights=[];Scenes.next={win:true};Scenes.push=function(n,a){if(n==='battle'){this.fights.push(a);return Promise.resolve(Object.assign({},this.next));}return push.call(this,n,a);};
}

(async()=>{const b=await chromium.launch(),t0=Date.now();let bad=0,n=0;const seen=new Set();
  const wrong=(w,t)=>{const k=w+t;if(seen.has(k))return;seen.add(k);bad++;console.log('  WRONG  '+w+': '+t);},head=t=>console.log('\n'+t),ok=t=>console.log('  ok     '+t);
  const open=async()=>{const p=await b.newPage({viewport:{width:480,height:432}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{const t=m.text();if(m.type()==='error'||/unknown|no gate|place: no|no water/i.test(t))p.errs.push(t.slice(0,200));});await p.exposeFunction('shot',f=>p.screenshot({path:f}));
    await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?test');await p.waitForFunction(()=>window.Test&&Test.manual);await p.evaluate(helpers,[STAGES]);return p;};
  if(A.shots)fs.mkdirSync(A.shots,{recursive:true});

  // ── the lists ──
  const lists=async p=>{const r=await p.evaluate(async([NO_TABLE,STAGES])=>{const bad=[],say=(w,t)=>bad.push([w,t]),spots={},where={},maps=[],info={};
    const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),pos=x=>typeof x==='number'&&x>0&&isFinite(x);
    for(const w of Object.values(WATERS)){const m=FishLog.mapOf(w);if(!MAPS[m])say(w.id,'belongs to no map');if(w.still?w.bugs.length:!w.bugs.length)say(w.id,'needs either bugs or a reason why nothing bites');if(w.still)continue;if(!Backdrop.names.includes(w.bg))say(w.id,'no such battle picture '+w.bg);
      const dup=new Set();for(const[id,k,,lv]of w.bugs){if(!BUGS[id])say(w.id,'no such bug '+id);if(!pos(k))say(w.id,id+' has weight '+k);if(!has(GRABS,id))say(w.id,'no words in GRABS for '+id);if(lv&&!(lv[0]>=1&&lv[0]<=lv[1]&&lv[1]<=MAX_LV))say(w.id,id+' has levels '+lv);if(dup.has(id))say(w.id,id+' is in there twice');dup.add(id);}
      for(const[id,k]of w.things){if(!THINGS[id])say(w.id,'no such thing '+id);if(!pos(k))say(w.id,id+' has weight '+k);}for(const[id,k]of w.items){if(!ITEMS[id])say(w.id,'no such item '+id);if(!pos(k))say(w.id,id+' has weight '+k);}}
    // conditions, in every chapter and before the first one: one that throws would stop the whole game on that map
    const G0=G;for(const q of[null,...QUEST_ORDER]){G=freshState();G.quest=q;for(const party of[[],[newBug('stag',30)]]){G.party=party;for(const w of Object.values(WATERS)){const t=c=>{try{cond(c);}catch(e){if(!bad.some(b=>b[0]===w.id))say(w.id,'a condition crashes ('+(q||'new game')+'): '+e.message);}};t(w.if);for(const o of[...w.bugs,...w.things])t(o[2]);try{if(!(w.lv[0]>=1&&w.lv[0]<=w.lv[1]))say(w.id,'levels '+w.lv);w.special&&w.special();}catch(e){say(w.id,'crashes ('+(q||'new game')+'): '+e.message);}}}}G=G0;if(bad.length)return{bad};   // the rest needs a game that runs
    // where can you stand, and what bites there
    for(const id in MAPS){let any=0;const mine=Object.values(WATERS).filter(w=>FishLog.mapOf(w)===id),wet=MAPS[id].rows.some(r=>/[~%]/.test(r));if(!wet&&!mine.length)continue;
      for(let s=0;s<STAGES.length;s++){await F_.start(id,s);if(wet){let c=0;const R=F_.reach();for(const[x,y]of R)for(const d of DIRN)if(Fish.line(x,y,d).length)c++;any=Math.max(any,c);
            if(!s)for(let y=0;y<World.map.h;y++)for(let x=0;x<World.map.w;x++)if(World.exitAt(x,y)&&Fish.wet(x,y))say(id,'the way out at '+[x,y]+' lies in water you can cast into');}
        for(const w of mine){if(spots[w.id]||!cond(w.if))continue;const q=F_.spot(w);if(q)spots[w.id]={map:id,stage:s,x:q.x,y:q.y,d:q.d};}
        for(const w of mine)if(spots[w.id]&&cond(w.if))for(const q of w.bugs)if(cond(q[2]))(where[q[0]]=where[q[0]]||new Set()).add(w.id);
        if(!any&&!mine.length)break;if(mine.length&&mine.every(w=>spots[w.id])&&s>0)break;}
      if(any){maps.push(id);if(!WATERS[id]&&!NO_TABLE[id])say(id,'you can stand at water here, and there is no table for it');if(WATERS[id]&&WATERS[id].dry)say(id,'open water, but its table is only for holes');}}
    for(const id in NO_TABLE)if(!maps.includes(id)||WATERS[id])say(id,'does not need to be an exception any more');
    for(const w of Object.values(WATERS))if(!spots[w.id])say(w.id,'nowhere to stand (or never open)');
    // the ones you only get on a line
    const from=Object.fromEntries(Object.keys(BUGS).filter(i=>BUGS[i].evo).map(i=>[BUGS[i].evo[1],i])),lineOnly=[];
    await F_.start('lilyport');setFlag('c2_done');for(let i=0;i<9;i++)Fish.log().got[DEX[i]]={n:1,best:9};Fish.log().casts=50;let big=null;for(let i=0;i<40&&!big;i++)big=WATERS.lilyport.special();if(big)(where[big.id]=where[big.id]||new Set()).add('lilyport (the big one)');
    for(const id of WATER_BUGS){const w=[...(where[id]||[])],e=from[id];if(!w.length&&!(e&&where[e]))say(id,'can never be caught');lineOnly.push(BUGS[id].name+': '+(w.join(', ')||'grows from '+BUGS[e].name));if(w.length&&!GRABS[id])say(id,'no words in GRABS');const h=/^(.*), on a line$/.exec(BUGS[id].home);if(h&&!w.some(k=>FishLog.name(FishLog.mapOf(WATERS[k]))===h[1]||k===h[1].toLowerCase().replace(/\W/g,'')))say(id,'its Bugdex page says '+BUGS[id].home+', and it bites in '+w.join(', '));}
    for(const id of[...Object.keys(GRABS),...Object.keys(where)]){if(!BUGS[id]){say(id,'words in GRABS for nobody');continue;}const s=(BUGART[id]||{}).size,[a,z]=Fish.range(id);if(!/\d\s*(mm|cm)/.test(s||''))say(id,'no size to measure on its Bugdex page: '+s);if(!(a>0&&z>a))say(id,'sizes '+[a,z]);
      if(/[.!?]$/.test(GRABS[id]))say(id,'GRABS ends with a full stop, and one is added');for(const gold of[false,true]){const t=Fish.line1({id,gold},Fish.size(id,1.15)),l=wrap(t,338,22).length;if(l>3)say(id,'its first line takes '+l+' rows, and a box has 3: '+t);}}
    // things
    const NOART=ItemArt.get('thing_that_is_not_there');
    const used=new Set(Object.values(WATERS).flatMap(w=>w.things.map(t=>t[0])));for(const id in THINGS){const t=THINGS[id];if(!t.name)say(id,'no name');const im=ItemArt.get('thing_'+id);if(!im||im===NOART||im.toDataURL()===NOART.toDataURL())say(id,'no picture');if(!used.has(id))say(id,'is in no water');
      for(const k of[1,2,3,7]){Fish.log().things[id]=k;let v;try{const x=k>1&&t.again?t.again:t.text;v=[].concat(typeof x==='function'?x(k):x||[]);}catch(e){say(id,'its text crashes for number '+k+': '+e.message);continue;}if(!v.length||!v.every(s=>typeof s==='string'&&s.length>3))say(id,'no text for number '+k);for(const s of v)if(!/\n/.test(s)&&wrap(s.replace(/\{name\}/g,'MMMMMMMM'),338,22).length>3)say(id,'too long for one box: '+s);}if(t.item&&!ITEMS[[].concat(t.item)[0]])say(id,'gives '+t.item);}
    // levels next to the wild bugs of the same map
    for(const w of Object.values(WATERS)){const m=MAPS[FishLog.mapOf(w)],l=m&&m.wild&&m.wild.list;if(!l||!w.bugs.length||w.id==='safaripark')continue;const lo=Math.min(...l.map(q=>q[1])),hi=Math.max(...l.map(q=>q[2]));for(const q of w.bugs){const v=q[3]||w.lv;if(v[0]<lo-3||v[1]>hi+4)say(w.id,q[0]+' is level '+v.join('-')+', the bugs in the grass are '+lo+'-'+hi);}}
    return{bad,spots,maps,lineOnly,waters:Object.keys(WATERS),still:Object.values(WATERS).filter(w=>w.still).map(w=>w.id),things:Object.keys(THINGS).length,species:Object.keys(where).length};},[NO_TABLE,STAGES]).catch(e=>({bad:[['lists','CRASH '+e.message.slice(0,300)]]}));
    r.bad.forEach(q=>wrong(...q));p.errs.splice(0).forEach(e=>wrong('page',e));return r;};

  // ── the coins ──
  const coins=async p=>{const r=await p.evaluate(async()=>{const out=[],bad=[],N=5000,worth=id=>/key|egg/.test(ITEMS[id].kind)?0:ITEMS[id].sell||Math.floor((ITEMS[id].price||0)/2);await F_.start('mosswick');for(const id in BUGS)G.caught[id]=1;
      for(const w of Object.values(WATERS)){if(!w.bugs.length)continue;const L=Fish.log();L.casts=1;L.row=0;let c=0,gold=0;const k={bug:0,thing:0,item:0},got={};for(let i=0;i<N;i++){const q=Fish.what(Object.assign({},w,{special:null,lv:w.lv}));k[q.k]++;if(q.k==='bug'){got[q.id]=(got[q.id]||0)+1;if(q.gold)gold++;if(!(q.lv>=1&&q.u>=0&&q.u<=1.2))bad.push([w.id,'a bad catch '+JSON.stringify(q)]);}else if(q.k==='item')c+=worth(q.id)*q.n;else{const t=THINGS[q.id];if(!t.once)c+=q.id==='can'?worth('scrap'):q.id==='coin_wish'?50:t.money||0;}}
        for(const q of w.bugs)if(cond(q[2])&&!got[q[0]])bad.push([w.id,q[0]+' never bites in '+N+' casts']);
        const v=c/N;if(v<1&&w.items.length||v>18)bad.push([w.id,'a cast is worth '+v.toFixed(1)+' coins']);if(k.bug/N<.75)bad.push([w.id,'only '+Math.round(k.bug/N*100)+'% bugs']);if(gold/N>.03)bad.push([w.id,'golden ones in '+(gold/N*100).toFixed(1)+'% of casts']);
        out.push([w.id,v,k.bug/N,k.thing/N,k.item/N,Object.entries(got).sort((a,b)=>b[1]-a[1]).map(([id,n])=>id+' '+(n/k.bug*100).toFixed(0)+'%').join(', ')]);}
      // everything that helps at once is still no gold mine
      G.lure=200;addItem('goldcrumb');G.gear.hat='antennae';Fish.log().row=99;if(Fish.goldOdds()>.2)bad.push(['golden','odds of '+Fish.goldOdds()+' with every help there is']);return{out,bad};});r.bad.forEach(q=>wrong(...q));return r.out;};

  const p0=await open();head('THE LISTS');const R=await lists(p0),was=bad;const stop=async()=>{await b.close();console.log(`\n${bad} wrong, and nothing else tried`);process.exit(1);};if(!R.waters)await stop();if(!bad)ok(`${R.waters.length} waters on ${R.maps.length} maps with water, ${R.species} species, ${R.things} things`);if(A.v||A.coins)R.lineOnly.forEach(t=>console.log('         '+t));
  head('THE COINS');const C=await coins(p0),v=C.map(c=>c[1]);if(bad===was)ok(`a cast is worth ${Math.min(...v).toFixed(1)} to ${Math.max(...v).toFixed(1)} coins`);if(A.coins)C.forEach(c=>console.log(`         ${c[0].padEnd(15)} ${c[1].toFixed(1).padStart(5)} coins   ${Math.round(c[2]*100)}% bugs, ${Math.round(c[3]*100)}% things, ${Math.round(c[4]*100)}% items   ${c[5]}`));

  head('THE SHALLOWS');const wet=await p0.evaluate(async dry=>{const out=[],bad=[];for(const id in MAPS){const w=MAPS[id].wild,swim=w?w.list.map(l=>l[0]).filter(b=>BUGS[b].type==='AQUATIC'):[];if(!swim.length)continue;
      await F_.start(id,0);const W=World;if(!W.map.kind.includes(KI.shallow)){if(!dry[id])bad.push([id,'has swimming bugs ('+swim.join(', ')+') and no shallow water']);continue;}W.quietTo=0;W.map.wild=Object.assign({},W.map.wild,{n:99,if:null});const R=F_.reach(),near=R.filter(([x,y])=>W.kind(x,y)==='shallow'),n={};let k=0;if(!near.length)bad.push([id,'nobody can get to its shallow water']);
      for(let i=0;i<1500&&near.length;i++){const p=(i%2?near:R)[Math.floor(Math.random()*(i%2?near:R).length)];W.place(W.player,p[0],p[1]);W.ents=W.ents.filter(e=>e.kind!=='bug');W.spawnWild(true);const e=W.ents.find(e=>e.kind==='bug');if(!e)continue;const s=BUGS[e.bug].type==='AQUATIC',q=W.kind(e.x,e.y);k++;n[e.bug]=1;if(s!==(q==='shallow'))bad.push([id,e.bug+' turned up in '+q]);}
      for(const l of w.list)if(cond(l[4])&&!n[l[0]])bad.push([id,l[0]+' never turned up']);out.push(id+' '+k);}return{out,bad};},NO_SHALLOWS);wet.bad.forEach(q=>wrong(...q));if(!wet.bad.length)ok(wet.out.join(', ')+' bugs, all where they belong');

  // ── the casts ──
  head('THE CASTS');const todo=R.waters.filter(w=>R.spots[w]&&(!A.only||A.only.split(',').includes(w)));
  const one=async(p,id)=>{const s=R.spots[id];const r=await p.evaluate(async([id,s,shots])=>{const w=WATERS[id],bad=[],F=F_;let n=0;try{
      const fresh=async()=>{await F.start(s.map,s.stage);const q=F.spot(w);Fish.what=what;return q;},what=Object.getPrototypeOf(Fish).what||Fish._what||(Fish._what=Fish.what);let q=await fresh();if(!q)return{n,bad:['nowhere to stand']};
      if(w.still){Fish.what=what;F.stand(q);await F.key('a');n++;if(!await F.until(()=>Fish.now&&Fish.now.st==='wait',60))return{n,bad:['A does not cast']};if(!await F.until(()=>Dialog.active,400))return{n,bad:['never says why nothing bites']};for(let i=0;i<40&&Dialog.active;i++){await F.key('a');await Test.run(3,false);}const e=await F.alive();return{n,bad:e?[e]:[]};}
      const b=w.bugs.find(b=>cond(b[2])),bug=(o={})=>Object.assign(Fish.bug(b[0],w.lv[0],{gold:false,u:.5}),w.big?{big:true,need:w.big}:{},o),t=async(name,what,o)=>{n++;const e=await F.cast(q,what,o);if(e)bad.push(name+': '+e);if(e&&!F.idle())q=await fresh();},k=bug();
      await t('in time',k,{how:'hit',shot:shots&&shots+'/'+id+'.png'});await t('too late',k,{how:'late'});await t('too early',k,{how:'early'});await t('too early twice',k,{how:'scare'});
      for(const when of['wait','come','near','bite'])await t('B',k,{how:'b',when});for(const when of['wait','come','near'])await t('walking off',k,{how:'walk',when});await t('B while pulling',bug({big:true,need:9}),{how:'b',when:'pull'});
      G.caught[b[0]]=1;await t('put it back',k,{how:'hit',back:true});await t('catch it again',k,{how:'hit'});await t('a golden one',bug({gold:true}),{how:'hit'});
      if(w.things.length)await t('a thing',{k:'thing',id:w.things[0][0]},{how:'hit'});if(w.items.length)await t('an item',{k:'item',id:w.items[0][0],n:1},{how:'hit'});
      // taps only: from a few steps away, on the water itself
      q=await fresh();const l=q.hole?null:Fish.line(q.x,q.y,q.d)[0],[dx,dy]=DIRS[q.d];let from=[q.x,q.y];{const Q=[[q.x,q.y,0]],S=new Set([q.x+','+q.y]);while(Q.length){const[x,y,c]=Q.shift();if(c>=3){from=[x,y];break;}for(const d of DIRN){const u=x+DIRS[d][0],v=y+DIRS[d][1];if(S.has(u+','+v)||!World.free(u,v,World.player,d)||!World.free(x,y,World.player,OPP[d])||World.exitAt(u,v)||World.kind(u,v)==='ledge')continue;S.add(u+','+v);Q.push([u,v,c+1]);}}}
      World.map.triggers=[];await t('taps only',k,{how:'hit',taps:true,from,water:l});
      // you lose the fight and wake up somewhere else
      q=await fresh();n++;{const e=await F.cast(q,k,{how:'hit',end:{lose:true}});if(e&&!/no fight/.test(e))bad.push('losing the fight: '+e);else if(World.map.id!=='mosswick')bad.push('losing the fight: you are still at '+World.map.id);}
      // the map changes in the middle of it (a scene that cannot wait), and right after it
      for(const st of['wait','bite']){q=await fresh();n++;Fish.what=()=>Object.assign({},k);F.stand(q);await F.key('a');await F.until(()=>Fish.now&&Fish.now.st===st);World.load('mosswick');await Test.run(3,false);const e=await F.alive();if(e)bad.push('another map while waiting for "'+st+'": '+e);}
      q=await fresh();n++;Fish.what=()=>Object.assign({},k);F.stand(q);await F.key('a');await F.until(()=>Fish.now&&Fish.now.st==='wait');await F.key('b');await F.until(F.idle,90);Script.run(s=>s.warp('mosswick','green'));await Test.run(5,false);const e=await F.alive();if(e)bad.push('leaving right after: '+e);
    }catch(e){bad.push('CRASH '+e.message+' '+String(e.stack).split('\n')[1]);}return{n,bad};},[id,s,A.shots?path.resolve(A.shots):null]).catch(e=>({n:0,bad:['CRASH '+e.message.slice(0,300)]}));
    n+=r.n;const e=[...r.bad,...new Set(p.errs.splice(0))];e.forEach(t=>wrong(id,t));if(!e.length)ok(`${id.padEnd(15)} ${r.n} casts at ${s.map} ${s.x},${s.y} facing ${s.d}${s.stage?' ('+STAGES[s.stage][0]+')':''}`);return!e.some(t=>/CRASH/.test(t));};

  // ── the pull, one big one each way, and the rest that needs doing only once ──
  const pull=async p=>{const r=await p.evaluate(async s=>{const bad=[],out=[],F=F_;await F.start(s.map,s.stage);const q=F.spot(WATERS.murkypond),what=Fish.what;
      const go=async(name,need,each,max,want='up')=>{Fish.what=()=>Fish.bug('waterbug',12,{gold:false,big:true,need,u:.9});F.stand(q);Scenes.next={win:true};await F.key('a');await F.until(()=>Fish.now&&Fish.now.st==='bite');await F.key('a');let f=0;while(Fish.now&&Fish.now.st==='pull'&&f<max){await each(f);await Test.run(1,false);f++;}const st=Fish.now&&Fish.now.st;Input.releaseAll();Input.hold=null;
        if(st!==want)bad.push(['pull',`${name} (${need} pulls): "${st}" after ${f} frames`]);else out.push(`${name}, ${need} pulls: ${(f/60).toFixed(1)} s`);for(let i=0;i<300&&!F.idle();i++)await F.key('a');const e=await F.alive();if(e)bad.push(['pull',name+': '+e]);};
      for(const need of[4,5,9,12]){await go('holding A',need,f=>{if(!f)Input.press('a','keys');},700);await go('tapping A',need,f=>{if(f%10===0)Input.press('a','keys');if(f%10===3)Input.release('a');},700);
        await go('tapping the picture',need,f=>{if(f%14===0){Input.mode='touch';Input.tap={x:200,y:160};}},700);await go('a finger on the picture',need,()=>{Input.mode='touch';Input.hold={x:200,y:160};},700);}
      await go('doing nothing',9,()=>{},400,'lost');await go('letting go halfway',9,f=>{if(f===0)Input.press('a','keys');if(f===60)Input.release('a');},500,'lost');
      // the calm setting: all the time in the world
      Opts.timing=false;Fish.what=()=>Fish.bug('strider',9,{gold:false,u:.4});F.stand(q);await F.key('a');await F.until(()=>Fish.now&&Fish.now.st==='bite');await Test.run(500,false);if(!Fish.now||Fish.now.st!=='bite')bad.push(['calm setting','the bite is gone after 8 seconds']);else{await F.key('b');await F.until(F.idle);}Opts.timing=true;
      // a press in the very first moment of the splash counts, and holding the way you look does not reel in
      Fish.what=()=>Fish.bug('strider',9,{gold:false,u:.4});F.stand(q);Input.press(q.d,'keys');await Test.run(2,false);await F.key('a');await F.until(()=>Fish.now&&Fish.now.st==='bite',1500);if(!Fish.now)bad.push(['holding a direction','reels in by itself']);else{await F.key('a');if(!Fish.now||Fish.now.st!=='pull')bad.push(['the first moment','A right at the splash is not heard']);}Input.releaseAll();for(let i=0;i<300&&!F.idle();i++)await F.key('a');
      // an angry bug right next to you waits until the line is in, and A twice in a row does not cast twice
      F.stand(q);Scenes.fights=[];const wild=World.mk({id:'wild_t',kind:'bug',bug:'ant',lv:3,x:q.x,y:q.y,dir:'up',wait:0,life:9000,mood:'bold',pop:0});World.ents.push(wild);{const s=DIRN.find(d=>d!==q.d&&World.free(q.x+DIRS[d][0],q.y+DIRS[d][1],wild,d));World.place(wild,q.x+DIRS[s][0],q.y+DIRS[s][1]);}
      Fish.cast(Fish.spot());let mid=0;while(Fish.now){await Test.run(1,false);if(Fish.now&&Scenes.fights.length)mid=1;}if(mid)bad.push(['a wild bug','starts a fight in the middle of a cast']);if(Fish.cast())bad.push(['A twice','casts again at once']);World.ents=World.ents.filter(e=>e!==wild);for(let i=0;i<300&&!F.idle();i++)await F.key('a');
      // a tap on the ground while nothing has come yet: reel in and go there
      F.stand(q);{const p=World.player,d=DIRN.find(d=>d!==q.d&&World.free(q.x+DIRS[d][0],q.y+DIRS[d][1],p,d)&&!World.exitAt(q.x+DIRS[d][0],q.y+DIRS[d][1])),to=[q.x+DIRS[d][0],q.y+DIRS[d][1]];World.snapCam();await F.key('a');await F.until(()=>Fish.now&&Fish.now.st==='wait'&&Fish.now.t>6);await F.tapAt((to[0]*TS+8-World.cam.x)*2,(to[1]*TS+8-World.cam.y)*2);await Test.run(60,false);if(Fish.now||p.x!==to[0]||p.y!==to[1])bad.push(['a tap on the ground','does not reel in and walk there: '+[p.x,p.y]+' instead of '+to]);}
      // in the Quiet nobody bites
      World.quietTo=1;Fish.what=what;F.stand(q);await F.key('a');await F.until(()=>Dialog.active,500);if(!Dialog.active||Object.keys(Fish.log().got).length>2)bad.push(['the Quiet','something bites']);for(let i=0;i<60&&!F.idle();i++)await F.key('a');World.quietTo=0;
      // something that does not exist stops the cast, not the game
      const errs=Main.errs,ce=console.error;console.error=()=>{};F.stand(q);Fish.cast(Fish.spot(),{what:{k:'bug',id:'nobody',lv:5,u:.5}});await Test.run(5,false);console.error=ce;if(Main.errs!==errs+1)bad.push(['a broken catch','is not reported']);{const e=await F.alive();if(e)bad.push(['a broken catch',e]);}
      // sugar water is used up by casting, too
      G.lure=15;Fish.what=what;for(const left of[5,0]){F.stand(q);await F.key('a');await F.until(()=>Fish.now&&Fish.now.st==='wait');await F.key('b');await F.until(F.idle);if(G.lure!==left)bad.push(['sugar water',G.lure+' steps left instead of '+left]);}
      // saves from before there was fishing, and half a log
      for(const f of[undefined,null,{},{got:{strider:{n:2}}},{casts:null,got:null,things:null}]){await F.start(s.map,s.stage);const d=JSON.parse(JSON.stringify(G));if(f===undefined)delete d.fish;else d.fish=f;localStorage.setItem(SAVE_KEY+1,JSON.stringify(d));if(!Save.load(1)){bad.push(['old save','does not load']);continue;}currentSlot=null;Scenes.stack=[];Scenes.push('world',{map:G.map,x:q.x,y:q.y,dir:q.d});await Test.run(2,false);
        const e=await F.cast(q,Fish.bug('strider',9,{gold:false,u:.5}),{how:'hit'});const L=G.fish;if(e||L.casts!==1||!(L.got.strider.best>0)||JSON.stringify(L).includes('null'))bad.push(['old save',JSON.stringify(f)+' → '+(e||JSON.stringify(L))]);}localStorage.removeItem(SAVE_KEY+1);
      Fish.what=what;return{bad,out};},R.spots.murkypond).catch(e=>({bad:[['pull','CRASH '+e.message.slice(0,300)]],out:[]}));r.bad.forEach(q=>wrong(...q));p.errs.splice(0).forEach(e=>wrong('pull',e));if(!r.bad.length)ok('a big one comes out by holding and tapping, keys and fingers; the Quiet, old saves and broken catches do no harm');if(A.v)r.out.forEach(t=>console.log('         '+t));};

  // ── the story comes first: whatever the arrow points at is never hidden behind "Cast" ──
  const story=async p=>{const r=await p.evaluate(async()=>{const bad=[];let n=0;for(const q of QUEST_ORDER){let map=QUESTS[q].map;try{if(typeof map==='function')map=map();}catch(e){continue;}if(!MAPS[map]||!Object.values(WATERS).some(w=>FishLog.mapOf(w)===map))continue;await F_.start(map,1,{quest:q,flags:{firstCatch:1,gotStarter:1,chapter:+(/^c(\d+)/.exec(q)||[0,1])[1]}});let g=null;try{g=World.guideTarget();}catch(e){}if(!g||g.exit||!(g.ent||g.obj||World.targetAt(g.x,g.y)))continue;n++;
        for(const d of DIRN){const x=g.x-DIRS[d][0],y=g.y-DIRS[d][1];if(!World.inside(x,y)||!World.free(x,y,World.player,d))continue;World.place(World.player,x,y);for(const look of DIRN){World.player.dir=look;if(World.findPrompt()==='Cast')bad.push([q,`next to its goal at ${[g.x,g.y]}, looking ${look}, A casts`]);}}}return{bad,n};}).catch(e=>({bad:[['story','CRASH '+e.message.slice(0,300)]],n:0}));r.bad.forEach(q=>wrong(...q));p.errs.splice(0);if(!r.bad.length)ok(`${r.n} goals of the story next to water: A does what the story needs`);};

  let i=0;const jobs=[...(A.only?[]:[pull,story]),...todo.map(w=>p=>one(p,w))];await Promise.all(Array.from({length:4},async(_,k)=>{let p=k?await open():p0;while(i<jobs.length){if(await jobs[i++](p)===false){await p.close();p=await open();}}await p.close();}));
  await b.close();console.log(`\n${n} casts, ${bad} wrong, ${((Date.now()-t0)/1000).toFixed(0)} s`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(2);});
