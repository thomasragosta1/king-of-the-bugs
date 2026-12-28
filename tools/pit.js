// The Old Antlion's pit (js/chapters/ch07.js), taken out of the running game and searched to the last tile. Run it after any change to the map, the drums or the sand.
//   the search     every tile there is, the sand running either way, the family stairs shut and open: is there a way to him from everywhere, and a way back up?
//   the puzzle     the shortest way in decisions, and how long people without a plan take: somebody curious, dice, somebody who stomps on everything, somebody who never does
//   the engine     every single move of a game from the top is made in the real game and has to end where the search says it does. Leaning on a rock does nothing,
//                  in the sand or beside it. A tap right above a drum walks there. Casting at a hole leaves you on firm ground. His back says one thing
//   the guide      the arrow never points through a rock at something you can't walk to, and in the sand there is none
//   old saves      a save on every tile of the map, walls too, with the old flags in every mix: does it land somewhere with a way to him?
//   the fights     lose each of the three: you start again next to it. Leave the pit in the middle and come back. Give me a minute, and up again
//   after it       nothing runs any more, and every tile, thing and hole can be walked to
//   the way down   the shortest way, played frame by frame with the pad, and again with nothing but taps
//   node tools/pit.js [--shots dir] [--map] [--quick]      exit code 1 if anything is wrong
//     --shots: pictures of it all on a phone, and one of the whole pit. --map: prints the pit. --quick: the search and the puzzle, no playing
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const A={};process.argv.slice(2).forEach((a,i,l)=>{if(a.startsWith('--'))A[a.slice(2)]=l[i+1]&&!l[i+1].startsWith('--')?l[i+1]:true;});
/** What the puzzle is supposed to be. fields: decisions and stomps on the shortest way, and how many presses half and nine in ten of the curious need */
const WANT={fields:[['the slope',6,2,[24,48],[50,110]],['the river',8,2,[35,70],[75,140]],['the bowl',9,3,[28,60],[60,125]]],minutes:[3,6,10],stuck:30};
let bad=0;const t0=Date.now(),say=(ok,t)=>{if(!ok)bad++;console.log((ok?'ok     ':'WRONG  ')+t);return ok;},note=t=>console.log('       '+t);
const W=45,DN=['up','right','down','left'],D={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},id=(x,y)=>y*W+x;

// ───────── out of the game ─────────
/** Everything about the pit the search needs, straight from the rule the game itself uses */
const dump=async()=>{const out={};
  for(const open of[0,1]){await Test.start({map:'antlionpit',x:22,y:3,quest:'c7_bottom',party:[['stag',50]],flags:{chapter:7,c7_grand:open,c7_shade:1,c7_metant:1,c7_stamped:1}});const P=World.map.pit,m=World.map,o=out[open?'open':'shut']={free:[],press:[]};
    if(m.w!==P.W||m.h!==P.W)throw new Error('the map is '+m.w+' x '+m.h);
    for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const f=World.ground(x,y)&&!(x===P.NEST[0]&&y===P.NEST[1]-1);o.free.push(f?1:0);if(f)for(const u of[0,1]){let c=[x,y];for(let d,i=0;(d=P.carries(c[0],c[1],!!u));i++){if(i>400)throw new Error('round and round at '+x+','+y);c=[c[0]+DIRS[d][0],c[1]+DIRS[d][1]];}
      o.press.push([x,y,u,c,...[...DIRN,'stomp'].map(k=>P.press(x,y,!!u,k))]);}}
    out.sand=P.at.map?[...Array(P.W*P.W)].map((_,i)=>P.at[i]||0):[];out.drum=P.DRUM;out.nest=P.NEST;
    if(!open)out.things=World.objs.filter(q=>q.o.item||q.type.startsWith('fi_')||q.o.text||q.type==='ch07_horn').map(q=>[q.type,q.x,q.y,q.w,q.h]);}
  return out;};

// ───────── the search ─────────
/** States: a shelf counts as one place, a tile in the sand as one each, with the sand running down (-) or turned round (+) */
function graph(G,drum,nest){
  const free=(x,y)=>x>=0&&y>=0&&x<W&&y<W&&G.free[id(x,y)],shelf={},cells=[];
  for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(free(x,y)&&!sand[id(x,y)]&&shelf[id(x,y)]===undefined){const n=cells.length,q=[[x,y]];shelf[id(x,y)]=n;for(let i=0;i<q.length;i++)for(const d of DN){const u=q[i][0]+D[d][0],v=q[i][1]+D[d][1];if(free(u,v)&&!sand[id(u,v)]&&shelf[id(u,v)]===undefined){shelf[id(u,v)]=n;q.push([u,v]);}}cells.push(q);}
  const at=(n,x,y)=>cells[n].some(c=>c[0]===x&&c[1]===y),name=cells.map((_,n)=>at(n,22,3)?'top':at(n,6,23)?'west shelf':at(n,27,11)?'east shelf':at(n,...nest)?'nest':at(n,11,21)?'niche':'shelf '+n);
  const key=(x,y,u)=>(shelf[id(x,y)]===undefined?x+','+y:name[shelf[id(x,y)]])+(u?'+':'-'),N=new Map(),land=new Map();
  for(const[x,y,u,c]of G.press)land.set(id(x,y)*2+u,key(c[0],c[1],u));
  for(const[x,y,u,c,...mv]of G.press){if(c[0]!==x||c[1]!==y)continue;const k=key(x,y,u);let n=N.get(k);if(!n)N.set(k,n={k,x,y,u,firm:shelf[id(x,y)]!==undefined,out:[]});
    mv.forEach((r,i)=>{if(!r)return;const to=key(r[0],r[1],r[2]?1:0);if(to===k)return;const e={m:i<4?DN[i]:'stomp',to,at:[x,y],end:[r[0],r[1]],L:r[3]},b=n.out.findIndex(q=>q.to===to&&(n.firm||q.m===e.m));if(b<0)n.out.push(e);else if(n.out[b].L>e.L)n.out[b]=e;});}
  return{N,land,cells,name,shelf};}
const secs=e=>(e.m==='stomp'?50:12)/60+e.L*3.6/60;
/** Presses from every state to where ok says yes (or seconds) */
function back(N,ok,cost=()=>1){const rev=new Map();for(const n of N.values())for(const e of n.out)(rev.get(e.to)||rev.set(e.to,[]).get(e.to)).push([n.k,cost(e)]);const T=new Map();let q=[];for(const n of N.values())if(ok(n)){T.set(n.k,0);q.push(n.k);}while(q.length){const nx=[];for(const k of q)for(const[p,w]of rev.get(k)||[])if(!T.has(p)||T.get(p)>T.get(k)+w+1e-9){T.set(p,T.get(k)+w);nx.push(p);}q=nx;}return T;}
/** The fewest decisions. Going on along a row, tile by tile the same way, belongs to the decision before */
function think(N,from,goal,skip){const s=from+'|',dist=new Map([[s,0]]),prev=new Map(),B=[[s]];for(let c=0;c<B.length&&c<90;c++){const q=B[c]||[];for(let i=0;i<q.length;i++){const u=q[i];if(dist.get(u)!==c)continue;const[k,last]=u.split('|'),n=N.get(k);if(goal(n)){const o=[];for(let a=u;prev.has(a);a=prev.get(a)[0])o.unshift(prev.get(a)[1]);return{n:c,way:o};}
    for(const e of n.out){if(skip&&skip(n,e))continue;const one=e.L===1&&e.m!=='stomp'&&!n.firm,w=one&&last===e.m?0:1,v=e.to+'|'+(one?e.m:'');if(dist.has(v)&&dist.get(v)<=c+w)continue;dist.set(v,c+w);prev.set(v,[u,e]);if(w)(B[c+1]=B[c+1]||[]).push(v);else q.push(v);}}}return null;}
const dice=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},pct=(a,p)=>a[Math.min(a.length-1,Math.floor(a.length*p))];
/** A stop belongs to a field; so does a step from a shelf into its sand. Drums on a shelf always count */
const BOX=[[2,11,10,22],[7,28,19,37],[17,11,27,23]],inBox=(b,x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3],here=(n,e,b)=>!n.firm||e.m==='stomp'||inBox(b,e.at[0]+D[e.m][0],e.at[1]+D[e.m][1]);
/** Somebody with eyes and no plan: goes where they have been least, and one time in four anywhere at all (noise 1: dice) */
function wander(N,from,goal,b,r,noise,cap=5000){const seen=new Map();let k=from,c=0,t=0;for(;!goal(N.get(k))&&c<cap;c++){seen.set(k,(seen.get(k)||0)+1);const n=N.get(k),o=n.out.filter(e=>here(n,e,b)),v=o.map(e=>seen.get(e.to)||0),m=Math.min(...v),z=r()<noise?o:o.filter((e,i)=>v[i]===m),e=z[Math.floor(r()*z.length)];k=e.to;t+=secs(e);}return[c,t];}
let sand;
function search(X){
  sand=X.sand;const S=graph(X.shut,X.drum,X.nest),O=graph(X.open,X.drum,X.nest),nest=n=>n.k.startsWith('nest'),top=n=>n.k.startsWith('top');
  console.log('\nTHE SEARCH   '+S.N.size+' places to stand with the stairs shut, '+O.N.size+' with them open');
  for(const[t,g]of[['shut',S],['open',O]]){const a=back(g.N,nest),b=back(g.N,top),miss=[...g.N.keys()].filter(k=>!a.has(k)),up=[...g.N.keys()].filter(k=>!b.has(k));
    say(!miss.length,`stairs ${t}: a way to him from everywhere, never more than ${Math.max(...a.values())} presses`+(miss.length?', but not from '+miss.join(' '):''));say(!up.length,`stairs ${t}: a way back up from everywhere, never more than ${Math.max(...b.values())} presses`+(up.length?', but not from '+up.join(' '):''));}
  const down=['west shelf','east shelf'].map((n,i)=>{const T=back(S.N,q=>q.k.startsWith(n),secs),k=['top','west shelf'][i];return Math.max(T.get(k+'-'),T.get(k+'+'));}),again=down[0]+down[1]+(26+7)*.17,stairs=21*.17;
  say(again<WANT.stuck,`somebody who leaves in the middle and knows the way is back at the grandsons in ${again.toFixed(0)} s, and by the stairs in ${stairs.toFixed(0)} s`);
  // the puzzle itself
  console.log('\nTHE PUZZLE');const F=[['top-',n=>n.k.startsWith('west')],['west shelf-',n=>n.k.startsWith('east')],['east shelf-',nest]],all=[];let dec=0,mv=0;const way=[];
  F.forEach(([from,goal],i)=>{const[name,d,st,half,most]=WANT.fields[i],b=BOX[i],T=think(S.N,from,goal);if(!say(!!T,name+': there is a way'))return;const L=T.way,s=L.filter(e=>e.m==='stomp').length;way.push(...L);dec+=T.n;mv+=L.reduce((a,e)=>a+secs(e),0);
    say(T.n>=d-1&&T.n<=d+1&&s>=st,`${name}: ${T.n} decisions, ${L.length} presses, ${s} stomps, the longest ride ${Math.max(...L.map(e=>e.L))} tiles`);
    say(!think(S.N,from,goal,(n,e)=>e.m==='stomp'&&!n.firm),name+': nobody gets through without stomping out in the sand');
    {let k=from,run=0,most=0;const o=[];for(const e of L){const c=S.N.get(k).out.filter(q=>here(S.N.get(k),q,b)).length;o.push(c);run=c<2&&k!==from?run+1:0;most=Math.max(most,run);k=e.to;}say(most<2,`${name}: the sand never plays it for you, never two stops on end with only one way on (${o.join(' ')})`);note(name+': '+L.map(e=>e.at+' '+e.m).join(' > '));}
    {let k=from,ok=false;const seen=new Set();while(!seen.has(k)&&!(ok=goal(S.N.get(k)))){seen.add(k);const n=S.N.get(k),o=n.out.filter(e=>e.m!=='stomp'&&here(n,e,b)).sort((a,c)=>c.L-a.L);if(!o.length)break;k=o[0].to;}say(!ok,name+': always taking the longest ride does not do it');}
    {const r=dice(3),T=[];for(let q=0;q<1500;q++){let k=from,l='',c=0;for(;c<2000;c++){const n=S.N.get(k);if(goal(n))break;const o=n.out.filter(e=>here(n,e,b)),x=o.find(e=>e.m==='stomp'&&!n.firm),z=o.filter(e=>e.m!=='stomp'),e=x&&l!=='stomp'?x:(z.length?z:o)[Math.floor(r()*(z.length||o.length))];l=e.m;k=e.to;}T.push(c);}T.sort((a,z)=>a-z);say(pct(T,.5)>=half[0],`${name}: stomping on every drum you pass is no way out either: half are through after ${pct(T,.5)} presses, nine in ten after ${pct(T,.9)}`);}
    const r=dice(5),c=[...Array(2000)].map(()=>wander(S.N,from,goal,b,r,.25)[0]).sort((a,z)=>a-z),z=[...Array(1500)].map(()=>wander(S.N,from,goal,b,r,1)[0]).sort((a,z)=>a-z),h=pct(c,.5),n=pct(c,.9);
    say(h>=half[0]&&h<=half[1]&&n>=most[0]&&n<=most[1],`${name}: without a plan half are through after ${h} presses, nine in ten after ${n}. Dice: ${pct(z,.5)} and ${pct(z,.9)}`);});
  {const r=dice(11);for(let q=0;q<2000;q++){let t=0,p=0;F.forEach(([from,goal],i)=>{const[a,s]=wander(S.N,from,goal,BOX[i],r,.25);p+=a;t+=s;});all.push(t+p*1.6);}all.sort((a,b)=>a-b);const m=[.1,.5,.9,.99].map(p=>pct(all,p)/60);
    say(m[0]>1.5&&m[1]>=WANT.minutes[0]&&m[1]<=WANT.minutes[1]&&m[2]<=WANT.minutes[2],`all of it: ${dec} decisions and ${mv.toFixed(0)} s of moving if you know the way. Without a plan and with 1.6 s to look: one in ten in ${m[0].toFixed(1)} min, half in ${m[1].toFixed(1)}, nine in ten in ${m[2].toFixed(1)}, 99 in 100 in ${m[3].toFixed(1)}`);}
  {const P=new Set(['top-']),w=[];for(const k of P)for(const e of S.N.get(k).out){P.add(e.to);if(e.to.startsWith('nest')&&!k.startsWith('nest'))w.push(k+' '+e.m);}note(P.size+' of them come up in a game that starts at the top. Ways to him: '+w.join(', '));S.play=P;}
  // what can be had, and from where
  for(const[type,x,y,w,h]of X.things){const near=[];for(let i=-1;i<=w;i++)for(let j=-1;j<=h;j++)if((i<0||i>=w)!==(j<0||j>=h)||type==='pickup'||type==='fi_hole')near.push([x+i,y+j]);
    const from=new Set();for(const[a,b]of near)if(a>=0&&b>=0&&X.shut.free[id(a,b)]&&(Math.abs(a-x)+Math.abs(b-y)<=1||w>1||h>1)){const s=S.shelf[id(a,b)];if(s!==undefined)from.add(S.name[s]);else for(const u of'-+')if(S.N.has(a+','+b+u))from.add('the sand');}
    if(!from.size)say(false,`${type} at ${x},${y} is out of reach`);else if(type==='pickup'||type.startsWith('fi_')||type==='ch07_horn')note(`${type} at ${x},${y}: ${[...from].join(', ')}`);}
  return{S,O,way};}
function draw(X){for(let y=0;y<W;y++)console.log(String(y).padStart(2)+' '+[...Array(W)].map((_,x)=>{const i=id(x,y);return X.drum.some(d=>d[0]===x&&d[1]===y)?'O':x===X.nest[0]&&y===X.nest[1]-1?'@':X.things.some(t=>t[0]==='pickup'&&t[1]===x&&t[2]===y)?'$':X.things.some(t=>t[0]==='fi_hole'&&t[1]===x&&t[2]===y)?'o':!X.open.free[i]?(sand[i]?'#':'█'):!X.shut.free[i]?'B':sand[i]?{up:'^',down:'v',left:'<',right:'>'}[sand[i]]:'.';}).join(''));}

// ───────── in the page ─────────
function helpers(){
  const real=Scenes.push,P=MAPS.antlionpit.pit;
  window.P_={fights:[],lose:0,
    /** The battle scene is left out here: the next `lose` fights are lost, the rest won */
    on(){Scenes.push=function(n,a){if(n!=='battle')return real.call(this,n,a);const L=a.foes||a.team||a.foe||[];P_.fights.push(a.name||(L[0]&&(L[0].id||L[0][0]))||a.wild&&(a.wild.id||a.wild[0]||a.wild)||'wild');return Promise.resolve(P_.lose>0&&P_.lose--?{lose:true}:{win:true});};},off(){Scenes.push=real;},
    async start(x,y,flags={},quest='c7_bottom',o={}){Input.releaseAll();Input.edge={};Input.tap=Input.hold=null;this.lose=0;this.fights=[];Test.picks=[];await Test.start(Object.assign({map:'antlionpit',x,y,quest,party:[['stag',50],['bee',50]],flags:Object.assign({chapter:7,firstCatch:1,metPip:1,humTold:1,c7_woke:1},flags)},o));World.ents=World.ents.filter(e=>e.kind!=='bug');World.map.wild.n=0;},
    at:()=>[World.player.x,World.player.y,flag('c7_up')?1:0],
    still:()=>!Script.running&&!Dialog.active&&!World.player.moving&&Scenes.is('world')&&!P.carries(World.player.x,World.player.y),
    /** Until nothing moves, clicking through whatever is said, and answering a question after a look at it. texts: what it was */
    async rest(max=4000,texts){for(let i=0,n=0;i<max;i++){if(this.still()){if(++n>2)return true;}else n=0;const d=Dialog.active;if(texts&&d){const t=(d.pages[d.i]||[]).join(' ');if(texts[texts.length-1]!==t)texts.push(t);}const ask=d&&d.choices&&d.i>=d.pages.length-1;if((d||!Scenes.is('world'))&&i%(ask?40:6)===0&&!Test.fast){Input.press('a','keys');await Test.run(1,false);Input.release('a');}else await Test.run(1,false);}return false;},
    goto(x,y,dir){World.place(World.player,x,y);World.player.dir=dir||'down';G.x=x;G.y=y;World.snapCam();},
    turn(x,y){const q=P.DRUM.find(d=>Math.abs(d[0]-x)+Math.abs(d[1]-y)===1);return q&&dirTo(x,y,q[0],q[1]);},
  };P_.on();
}
/** Every move of a whole game, made for real: [x,y,up,move] and where it has to end */
const replay=async L=>{const wrong=[];Test.fast=true;let open=-1;for(const[x,y,u,m,ex,ey,eu,o]of L){if(open!==o){await P_.start(22,3,{c7_grand:o,c7_shade:1,c7_metant:1,c7_stamped:1},'c7_truck');open=o;}
  setFlag('c7_up',!!u);P_.goto(x,y);World.ents=World.ents.filter(e=>e.kind!=='bug'&&e.kind!=='npc');World.lock=0;await Test.run(2,false);if(P_.at().join()!==[x,y,u].join()){wrong.push([x,y,u,'does not stay: '+P_.at()]);await P_.rest();continue;}
  if(m==='stomp'){World.player.dir=P_.turn(x,y);await Test.press('a');}else{Input.press(m,'keys');await Test.run(1,false);Input.release(m);}await P_.rest();if(P_.at().join()!==[ex,ey,eu].join())wrong.push([x,y,u,m,'ends at '+P_.at()+', not '+[ex,ey,eu]]);}return wrong;};
/** On a phone: taps right above a drum, the holes, and his back */
const smalls=async()=>{const o=[],P=MAPS.antlionpit.pit,all={c7_stamped:1,c7_shade:1,c7_grand:1};Test.fast=false;
  const ev=(k,x,y)=>{const r=SCREEN.getBoundingClientRect();SCREEN.dispatchEvent(new PointerEvent(k,{clientX:r.left+x*r.width/GW,clientY:r.top+y*r.height/GH,pointerType:'touch',pointerId:7,cancelable:true}));},
    finger=async(x,y,part=8)=>{const a=(x*TS+8-World.cam.x)*2,b=(y*TS+part-World.cam.y)*2;ev('pointerdown',a,b);await Test.run(4,false);ev('pointerup',a,b);await Test.run(1,false);};
  // from two or three steps away on firm ground: the tile above a drum, then the drum itself
  await P_.start(22,3,all,'c7_truck');const bad=[];let n=0,hit=0;for(const[x,y]of P.DRUM){if(!World.ground(x,y-1)||P.flow(x,y-1))continue;for(const part of[2,8,14]){const from=[[x+2,y-1],[x-2,y-1],[x,y-3],[x-1,y-2],[x+1,y-2]].find(q=>World.ground(...q)&&!P.flow(...q));if(!from){bad.push('nowhere to stand near '+[x,y]);continue;}
      n++;await P_.start(...from,all,'c7_truck');Input.mode='touch';World.ents=World.ents.filter(e=>e.kind!=='npc');await Test.run(30,false);await finger(x,y-1,part);await Test.run(6,false);await P_.rest(900);if(P_.at().join()!==[x,y-1,0].join())bad.push(`above ${x},${y} at ${part}: ${P_.at()}`);
      if(part===8){hit++;await finger(x,y);await Test.run(6,false);await P_.rest(900);if(P_.at()[2]!==1)bad.push(`the drum at ${x},${y} does not hear a finger`);}}}
  o.push([n>=9&&!bad.length,`${n} taps on the tile above a drum walk there, ${hit} on the drum itself stomp`+(bad.length?', but '+bad.join(' | '):'')]);
  // the holes: standing on one and next to it, every way you can look, sand up and down
  const wet=[];let c=0;for(const u of[0,1])for(const jar of[0,1]){await P_.start(22,3,Object.assign({c7_up:u,it7_p4:jar},all),'c7_bottom',{items:{crumbrod:1}});const H=World.objs.filter(q=>q.type==='fi_hole').map(q=>[q.x,q.y]);for(const[x,y]of H)for(const dir of DIRN){c++;await P_.start(x,y,Object.assign({c7_up:u,it7_p4:jar},all),'c7_bottom',{items:{crumbrod:1}});World.player.dir=dir;await Test.run(3,false);const t=World.findTarget();if(t&&t.obj&&t.obj.o.item||x===11&&!jar){c--;continue;}   // in the niche the jar lies in front of the hole: first one, then the other
      Input.press('a','keys');await Test.run(2,false);Input.release('a');for(let i=0;i<400&&!Fish.now;i++)await Test.run(1,false);const p=World.player;if(!Fish.now||P.carries(p.x,p.y))wet.push(`${x},${y} ${dir}${u?'+':'-'}: ${Fish.now?'in the sand at '+[p.x,p.y]:'no cast'}`);
      for(let i=0;i<40&&Script.running>0;i++){Input.press('b','keys');await Test.run(3,false);Input.release('b');await Test.run(12,false);}}}
  o.push([c>40&&!wet.length,`${c} casts from on top of a hole, and never standing in running sand`+(wet.length?', but '+wet.slice(0,5).join(' | '):'')]);
  // his back
  const says=[];for(const x of[21,22,23])for(const u of[0,1]){await P_.start(x,14,Object.assign({c7_up:u},all));await Test.run(3,false);if(u&&P_.at()[1]!==14){await P_.rest();continue;}World.player.dir='down';const T=[];Input.press('a','keys');await Test.run(2,false);Input.release('a');await P_.rest(900,T);says.push(T.join(' / '));}
  o.push([says.length>=3&&says.every(t=>t==='Wrong end.'),'on his back: '+[...new Set(says)].join(' | ')]);
  await P_.start(22,14,Object.assign({c7_calm:1},all),'c7_truck');World.player.dir='down';await Test.run(3,false);o.push([!World.findTarget(),'and nobody to talk to there once he sits in his hole']);return o;};
/** What the arrow shows from every tile you can stand on */
const guide=async()=>{const o=[],P=MAPS.antlionpit.pit,W=World;Test.fast=true;
  for(const g of[0,1]){await P_.start(22,3,{c7_grand:g,c7_shade:1,c7_metant:1,c7_stamped:1});Test.fast=false;const firm=(x,y)=>W.ground(x,y)&&!P.flow(x,y),comp=new Map();let n=0;for(let y=0;y<W.map.h;y++)for(let x=0;x<W.map.w;x++)if(firm(x,y)&&!comp.has(x+','+y)){n++;comp.set(x+','+y,n);const L=[[x,y]];for(const[a,b]of L)for(const d of DIRN){const u=a+DIRS[d][0],v=b+DIRS[d][1];if(firm(u,v)&&!comp.has(u+','+v)){comp.set(u+','+v,n);L.push([u,v]);}}}
    const bad=[],seen={};let k=0,none=0;for(let y=0;y<W.map.h;y++)for(let x=0;x<W.map.w;x++){if(!W.ground(x,y)||x===P.NEST[0]&&y>=P.NEST[1]-1&&y<=P.NEST[1])continue;W.player.x=x;W.player.y=y;const t=W.guideTarget(),c=comp.get(x+','+y);if(!t){none++;if(c&&y>12&&y!==21&&y!==20&&y!==19&&!(y===28||y===29))bad.push('nothing at '+[x,y]);continue;}k++;if(!c){bad.push('an arrow in the sand at '+[x,y]);continue;}
      const by=[[0,0],...DIRN.map(d=>DIRS[d])].some(d=>comp.get((t.x+d[0])+','+(t.y+d[1]))===c);if(!by)bad.push(`from ${x},${y} to ${t.x},${t.y}`);seen[t.ent?t.ent.id:t.x+','+t.y]=1;}
    W.place(W.player,22,3);o.push([!bad.length,`stairs ${g?'open':'shut'}: from ${k} tiles the arrow shows something you can walk to from there (${Object.keys(seen).join(' · ')}), on ${none} in the sand and right at it there is none`+(bad.length?', but '+bad.length+': '+bad.slice(0,6).join(' | '):'')]);
    const f=()=>{const t=W.guideTarget();return t?W.wayTo(t.x-W.player.x,t.y-W.player.y):null;};if(!g){const a=f();W.place(W.player,24,41);const b=f();o.push([/west/.test(a)&&/west/.test(b),`from the top your bug looks ${a}, from the dead end in the south ${b}`]);}}
  Test.fast=true;return o;};
const saves=async([from,to])=>{const r=[];Test.fast=true;const W=World.map.w;for(let i=from;i<to;i++){const x=i%W,y=i/W|0;for(let k=0;k<4;k++){const f={c7_up:k&1,c7_grand:k>>1,c7_shade:(i+k)&1,c7_stamped:(i>>1)&1,c7_pushed:(i>>2)&1,c7_metant:(i>>3)&1};await P_.start(x,y,f,'c7_bottom',{frames:1});const ok=await P_.rest();const p=World.player;r.push([x,y,k,ok?1:0,World.map.id,...P_.at(),flag('c7_grand')?1:0,flag('c7_calm')?1:0]);}}return r;};
/** The bot from a handful of odd places, down to the end of the fight */
const bots=async L=>{const r=[];for(const[x,y,f]of L){await P_.start(x,y,f);const s=await Test.story({until:'c7_truck',max:900});r.push([x,y,JSON.stringify(f),s.ok?'':s.why+' at '+JSON.stringify(s.at)]);}Test.fast=true;return r;};
const losses=async()=>{const r=[];Test.fast=true;const say=(ok,t)=>r.push([ok,t]);
  const J=[['the camel spider',6,20,{c7_stamped:1},'c7_shade',[6,23]],['the grandsons',18,36,{c7_stamped:1,c7_shade:1},'c7_grand',[20,36]],['the Old Antlion',22,21,{c7_stamped:1,c7_shade:1,c7_grand:1,c7_up:1},'c7_calm',[22,18]]];
  for(const[n,x,y,f,k,home]of J)for(const again of[false,true]){await P_.start(x,y,f);P_.lose=again?1:3;if(k==='c7_calm')Test.picks=[0];if(again||k==='c7_calm')Test.picks.push(0);
    // walk into it from the sand above
    Test.fast=true;const texts=[];await P_.rest(6000,texts);let a=P_.at();
    if(flag(k)){say(again,`${n}: lost, tried again at once, won`+(again?'':' although it was lost'));continue;}
    const near=World.map.id==='antlionpit'&&Math.abs(a[0]-home[0])+Math.abs(a[1]-home[1])<=1;say(near,`${n}: lost, and you start again at ${a.slice(0,2)}`);if(!near)continue;
    // and the way to have it out again
    P_.lose=0;Test.picks=[];const g=await Test.story({until:'nowhere',max:12,stop:()=>!!flag(k)});say(!!flag(k),`${n}: the fight is right there when you want it`+(flag(k)?'':': '+JSON.stringify(P_.at())+' '+(g.why||'')));}
  return r;};

/** [name, where, flags, what happens before the picture] */
const PICS=(K,K2,K3)=>{const stomp="World.player.dir=P_.turn(World.player.x,World.player.y);await Test.press('a');",go=d=>`await Test.press('${d}');`,run=n=>`await Test.run(${n});`;return[
  ['01_top',22,3,{start:1}],['02_slope',5,11,K,run(30)],['03_ride',5,11,K,go('down')+run(12)],['04_first_hiccup',5,20,{},stomp+run(74)],['05_hiccup_from_far',5,20,K,stomp+run(14)],['06_turned',5,20,K,stomp+run(80)],['07_west_shelf',6,25,K2,run(30)],['08_spider',6,20,K,'for(let i=0;i<200&&!Dialog.active;i++)await Test.run(1);'+run(40)],
  ['09_river',8,28,K2,run(40)],['10_river_ride',8,28,K2,go('right')+run(60)],['11_river_up',14,36,K2,stomp+run(80)],['12_grandsons',18,36,K2,'for(let i=0;i<200&&!Dialog.active;i++)await Test.run(1);'+run(40)],['13_boulder',20,36,K2,"P_.lose=0;Script.run(async s=>{await s.pan(31,9,1);await s.wait(300);});"+run(12)],['14_east_shelf',27,16,K3,run(20)],
  ['15_bowl',26,12,K3,run(30)],['16_bowl_hiccup',26,12,K3,stomp+run(12)],['17_bowl_deep',26,23,Object.assign({c7_up:1},K3),run(30)],['18_under_him',22,22,K3,run(30)],['19_in_his_lap',22,22,K3,stomp+'for(let i=0;i<300&&!Dialog.active;i++)await Test.run(1);'+run(40)],['20_ask',9,25,K2,"World.player.dir='up';await Test.press('a');for(let i=0;i<200&&!Dialog.active;i++)await Test.run(1);"+run(50)],
  ['21_calm',22,19,Object.assign({c7_calm:1},K3),run(40)],['22_after_the_story',22,18,Object.assign({c7_calm:1,gameDone:1},K3),run(40)],['23_glass_tree',24,42,K,run(30)],['24_niche',10,21,K,go('right')+run(40)]];};

// ───────── all of it ─────────
(async()=>{
  const b=await chromium.launch(),phone={viewport:{width:393,height:760},deviceScaleFactor:2,hasTouch:true,isMobile:true};
  const open=async o=>{const p=await b.newPage(o||{viewport:{width:480,height:432}});p.on('pageerror',e=>{say(false,'the page broke: '+e.message);});p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&!/willReadFrequently/.test(m.text()))say(false,'['+m.type()+'] '+m.text());});
    await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?test'+(o?'&touch':''));await p.waitForFunction(()=>window.Test&&Test.manual);await p.evaluate(helpers);return p;};
  const p=await open(),X=await p.evaluate(dump);const{S,O,way}=search(X);if(A.map){console.log('');draw(X);}
  if(!A.quick){
    console.log('\nTHE ENGINE');
    const L=[];for(const[g,o]of[[S,0],[O,1]]){const P=new Set(['top-']);for(const k of P)for(const e of g.N.get(k).out)P.add(e.to);for(const k of P)for(const e of g.N.get(k).out)if(k!=='nest+')L.push([...e.at,k.endsWith('+')?1:0,e.m,...e.end,e.to.endsWith('+')?1:0,o]);}
    const wr=await p.evaluate(replay,L);say(!wr.length,`${L.length} moves made in the real game, all of them end where the search says`+(wr.length?', but '+wr.length+' do not: '+wr.slice(0,6).map(w=>w.join(' ')).join(' | '):''));

    {const H=[];for(const k of S.play){const n=S.N.get(k);if(n.firm)continue;for(const d of DN)if(!n.out.some(e=>e.m===d)&&!X.shut.free[id(n.x+D[d][0],n.y+D[d][1])])H.push([n.x,n.y,n.u,d]);}
      for(const[x,y,u,c]of X.shut.press)if(!sand[id(x,y)]&&DN.some(d=>sand[id(x+D[d][0],y+D[d][1])]))for(const d of DN)if(!X.shut.free[id(x+D[d][0],y+D[d][1])]&&!(x+D[d][0]===X.nest[0]&&y+D[d][1]===X.nest[1]-1))H.push([x,y,u,d]);
      const w=await p.evaluate(async L=>{const w=[];Test.fast=false;await P_.start(22,3,{c7_shade:1,c7_metant:1,c7_stamped:1},'c7_truck');for(const[x,y,u,d]of L){setFlag('c7_up',!!u);P_.goto(x,y);await Test.run(2,false);Input.press(d,'keys');await Test.run(45,false);Input.release(d);await Test.run(2,false);if(P_.at().join()!==[x,y,u].join())w.push(x+','+y+' '+d+' > '+P_.at());}return w;},H);say(!w.length,`${H.length} times leaning on something that is in the way, in the sand and beside it, and never pushed off to the side`+(w.length?', but '+w.slice(0,6).join(' | '):''));}

    {const q=await open(phone),r=await q.evaluate(smalls);for(const[ok,t]of r)say(ok,t);await q.close();}
    console.log('\nTHE GUIDE');for(const[ok,t]of await p.evaluate(guide))say(ok,t);

    console.log('\nOLD SAVES');{const n=W*W,parts=[];for(let i=0;i<n;i+=225)parts.push([i,Math.min(n,i+225)]);const R=[];for(const q of parts)R.push(...await p.evaluate(saves,q));const miss=[],ta=back(S.N,q=>q.k.startsWith('nest')),tb=back(O.N,q=>q.k.startsWith('nest'));
      for(const[x,y,k,ok,m,ax,ay,u,g,c]of R){const G=g?O:S,s=G.land.get(id(ax,ay)*2+u);if(!ok||m!=='antlionpit'||!c&&(!s||!(g?tb:ta).has(s)))miss.push(`${x},${y} (${k}) > ${m} ${ax},${ay}`);}
      say(!miss.length,`${R.length} saves: every tile of the map, sand up and down, grandsons met or not, the other flags mixed: all of them end up where there is a way to him`+(miss.length?', but not '+miss.length+': '+miss.slice(0,6).join(' | '):''));
      const B=[[22,24,{}],[12,10,{c7_up:1}],[33,13,{c7_stamped:1}],[17,30,{c7_shade:1}],[21,38,{c7_shade:1,c7_up:1}],[28,19,{c7_grand:1,c7_shade:1,c7_metant:1}],[38,20,{c7_grand:1,c7_up:1}],[23,33,{c7_stamped:1,c7_up:1}],[6,30,{}],[8,15,{c7_up:1,c7_shade:1}],[14,33,{c7_shade:1}],[26,20,{c7_grand:1,c7_up:1}],[11,21,{c7_up:1}],[25,40,{}],[31,9,{}],[22,18,{c7_metant:1}]],r=await p.evaluate(bots,B),z=r.filter(q=>q[3]);
      say(!z.length,`${B.length} of them played on to the end by the bot`+z.map(q=>' | '+q.join(' ')).join(''));}

    console.log('\nTHE FIGHTS');for(const[ok,t]of await p.evaluate(losses))say(ok,t);
    {const r=await p.evaluate(async()=>{const o=[];Test.fast=true;
        // Give me a minute: he hiccups, the way down opens, and the drum brings you back up
        await P_.start(22,21,{c7_stamped:1,c7_shade:1,c7_grand:1,c7_up:1});Test.picks=[1];await P_.rest();const a=P_.at();o.push([a[0]===22&&a[1]===18&&!a[2]&&!flag('c7_calm'),'Give me a minute: the sand runs down again, you are not locked in ('+a+')']);
        await Test.press('down');await P_.rest();const c=P_.at();World.player.dir='down';P_.lose=1;Test.picks=[0,1];await Test.press('a');await P_.rest(9000);const d=P_.at();o.push([c[1]===22&&d[1]===18&&d[2]===1&&!flag('c7_calm'),'up again by the drum, and he starts at once ('+c+' > '+d+'). Lost']);
        await Test.press('down');await P_.rest();const e=P_.at();o.push([e[1]===18&&!e[2],'stepping off against the sand throws you back and he hiccups, so the way down is open ('+e+')']);
        World.player.dir='up';Test.picks=[0];await Test.press('a');await P_.rest(9000);o.push([!!flag('c7_calm')&&G.quest==='c7_truck','talking to him starts the fight again, and it is won']);
        // out of the pit from the end of the river, and in again
        for(const[t,f]of[['the west shelf',{c7_shade:1,c7_stamped:1,c7_up:1}],['the east shelf',{c7_shade:1,c7_stamped:1,c7_grand:1}]]){await P_.start(22,3,f);const F=()=>['c7_up','c7_shade','c7_stamped','c7_grand'].map(k=>flag(k)?1:0).join(''),a=F(),go=async d=>{const m=World.map.id;for(let i=0;i<12&&World.map.id===m;i++){await Test.press(d);await P_.rest();}return World.map.id;};
          const out=await go('up'),q=World.player,x=exitsOf(World.map).find(e=>e.to==='antlionpit'),back=x&&DIRN.find(d=>World.exitAt(q.x+DIRS[d][0],q.y+DIRS[d][1])||World.exitAt(q.x+2*DIRS[d][0],q.y+2*DIRS[d][1])),again=back&&await go(back),b=F(),at=P_.at(),s=again==='antlionpit'&&await Test.story({until:'c7_truck',max:900});Test.fast=true;
          o.push([out==='wreckage'&&again==='antlionpit'&&a===b&&s&&s.ok,`gave up after ${t}, out of the pit on foot and in again: at ${at.slice(0,2)}, the sand and everybody as they were, and on to the end`+(s&&s.ok?'':' '+[out,back,again,a,b,s&&s.why])]);}
        return o;});for(const[ok,t]of r)say(ok,t);}

    console.log('\nAFTER IT');{const r=await p.evaluate(async()=>{const o=[];Test.fast=true;for(const[t,q,f]of[['after the fight','c7_truck',{c7_calm:1,c7_shade:1,c7_grand:1,c7_stamped:1,c7_metant:1}],['an old save that won with the grandsons left out','c7_truck',{c7_calm:1,c7_up:1}],['after the whole story',null,{gameDone:1,chapter:14,c7_calm:1,c7_shade:1,c7_grand:1,c7_up:0}]]){await P_.start(22,3,f,q);
        const W=World,seen=new Set(['22,3']),L=[[22,3]];for(const[x,y]of L)for(const d of DIRN){const u=x+DIRS[d][0],v=y+DIRS[d][1];if(!seen.has(u+','+v)&&W.ground(u,v)){seen.add(u+','+v);L.push([u,v]);}}let left=[];for(let y=0;y<W.map.h;y++)for(let x=0;x<W.map.w;x++)if(W.ground(x,y)&&!seen.has(x+','+y))left.push(x+','+y);
        const things=W.objs.filter(q=>q.o.item||q.o.text||q.def.talk||q.type.startsWith('fi_')),off=things.filter(q=>{for(let i=-1;i<=q.w;i++)for(let j=-1;j<=q.h;j++)if(seen.has((q.x+i)+','+(q.y+j)))return false;return true;});let moved=0;
        for(const[x,y]of[[5,15],[12,32],[22,21],[26,17],[8,28]]){P_.goto(x,y);await Test.run(8,false);if(W.player.x!==x||W.player.y!==y||Script.running)moved++;}
        P_.goto(26,12,'right');Test.fast=false;await Test.press('a');const s=Dialog.active&&Dialog.active.pages[0].join(' ');await P_.rest();Test.fast=true;
        o.push([!left.length&&!off.length&&!moved&&/proud/.test(s),`${t}: ${seen.size} tiles and ${things.length} things in reach, nothing runs`+(left.length?', but not '+left.slice(0,8):'')+(off.length?', but not '+off.map(q=>q.type):'')]);}return o;});for(const[ok,t]of r)say(ok,t);}

    // the way down, for real
    console.log('\nTHE WAY DOWN');if(A.shots)fs.mkdirSync(A.shots,{recursive:true});
    for(const how of['the pad','taps']){const q=how==='taps'?await open(phone):p,shot=async n=>{if(A.shots&&how==='taps'){await q.evaluate(()=>Main.draw());await q.screenshot({path:path.join(A.shots,n+'.png')});}};
      const r=await q.evaluate(async([way,tap])=>{Test.fast=false;Test.winAll=true;await P_.start(22,2,{},'c7_pit');Input.mode=tap?'touch':'keys';let frames=0;const run=Test.run;Test.run=async function(n=1,d){frames+=n;return run.call(this,n,d);};const texts=[],p=()=>World.player,log=[];
        const ev=(k,x,y)=>{const r=SCREEN.getBoundingClientRect();SCREEN.dispatchEvent(new PointerEvent(k,{clientX:r.left+x*r.width/GW,clientY:r.top+y*r.height/GH,pointerType:'touch',pointerId:7,cancelable:true}));},
          finger=async(x,y)=>{const a=(x*TS+8-World.cam.x)*2,b=(y*TS+9-World.cam.y)*2;if(a<4||b<4||a>476||b>428)log.push('off the screen: '+[x,y]);ev('pointerdown',a,b);await Test.run(4,false);ev('pointerup',a,b);await Test.run(1,false);};
        // a press where nothing else is going on: the pad, or a finger on the tile
        const press=async(m,x,y)=>{if(tap)await finger(x,y);else{Input.press(m,'keys');await Test.run(3,false);Input.release(m);}};
        const walk=async(x,y,enough)=>{for(let i=0;i<14&&(p().x!==x||p().y!==y);i++){if(enough&&enough())return true;if(tap){const w=World.findPath(p().x,p().y,(a,b)=>a===x&&b===y);if(!w)break;let a=p().x,b=p().y;for(const[j,d]of w.entries()){const u=a+DIRS[d][0],v=b+DIRS[d][1];if(j&&Math.abs((u*TS+8-World.cam.x)-VW/2)>VW/2-6||j&&Math.abs((v*TS+8-World.cam.y)-VH/2)>VH/2-6)break;a=u;b=v;if(PIT_SAND(a,b))break;}while(World.targetAt(a,b+1)&&w.length>1){const i=w.findIndex((_,j)=>{let u=p().x,v=p().y;for(let q=0;q<=j;q++){u+=DIRS[w[q]][0];v+=DIRS[w[q]][1];}return u===a&&v===b;});if(i<1)break;a-=DIRS[w[i]][0];b-=DIRS[w[i]][1];}await finger(a,b);await P_.rest(900,texts);}
          else{const w=World.findPath(p().x,p().y,(a,b)=>a===x&&b===y);if(!w)break;for(const d of w){const a=p().x+p().y*99;Input.press(d,'keys');for(let j=0;j<30&&p().x+p().y*99===a;j++)await Test.run(1,false);Input.release(d);await P_.rest(900,texts);}}}return p().x===x&&p().y===y;};
        const PIT_SAND=(x,y)=>!!World.map.pit.flow(x,y);
        await press('down',22,3);await P_.rest(3000,texts);await walk(22,5);await P_.rest(3000,texts);const f0=frames;let n=0;
        const near=d=>Math.abs(d[0]*TS+8-World.cam.x-VW/2)<VW/2-14&&Math.abs(d[1]*TS+8-World.cam.y-VH/2)<VH/2-14;
        for(const e of way){const D0=e.m==='stomp'&&World.map.pit.DRUM.find(q=>Math.abs(q[0]-e.at[0])+Math.abs(q[1]-e.at[1])===1),far=tap&&D0&&!World.map.pit.flow(p().x,p().y);   // a finger can point at a drum from anywhere on the shelf
          if(!(p().x===e.at[0]&&p().y===e.at[1])&&!await walk(...e.at,far?()=>near(D0):null)){log.push('could not walk to '+e.at+' from '+P_.at());break;}
          if(e.m==='stomp'){const d=D0;if(tap)await finger(...d);else{p().dir=dirTo(p().x,p().y,...d);await Test.press('a');}}else await press(e.m,p().x+DIRS[e.m][0],p().y+DIRS[e.m][1]);
          await Test.run(3,false);n++;if(!await P_.rest(6000,texts)){log.push('never came to rest after '+e.m+' at '+e.at+' '+JSON.stringify(Test.where()));break;}
          if(!e.to.startsWith('nest')&&!far&&(p().x!==e.end[0]||p().y!==e.end[1])){log.push(e.m+' at '+e.at+' ended at '+P_.at()+', not '+e.end);break;}}
        Test.run=run;return{ok:!!flag('c7_calm')&&G.quest==='c7_truck',n,frames:frames-f0,texts,log,fights:P_.fights,at:Test.where()};},[way,how==='taps']);
      say(r.ok&&!r.log.length,`${how}: all the way down and the core back, ${r.n} moves, ${(r.frames/60).toFixed(0)} s with everything that is said. Fights: ${r.fights.join(', ')}`+(r.log.length?'  '+r.log.join(' | '):'')+(r.ok?'':' '+JSON.stringify(r.at)));if(how==='the pad')note(r.texts.length+' boxes: '+r.texts.map(t=>t.replace(/\*/g,'')).join(' / '));
    }
  }
  if(A.shots){fs.mkdirSync(A.shots,{recursive:true});const q=await open(phone),K={c7_stamped:1},K2={c7_stamped:1,c7_shade:1},K3={c7_stamped:1,c7_shade:1,c7_grand:1};
    for(const[n,x,y,f,js]of PICS(K,K2,K3)){const err=await q.evaluate(async([x,y,f,js])=>{Test.fast=false;await P_.start(x,y,f,f.gameDone?null:f.c7_calm?'c7_truck':f.start?'c7_pit':'c7_bottom');Input.mode='touch';await Test.run(4);try{await new(Object.getPrototypeOf(async function(){}).constructor)(js||'')();}catch(e){return e.message;}Main.draw();},[x,y,f,js]);if(err)say(false,n+': '+err);await q.screenshot({path:path.join(A.shots,n+'.png')});}
    // the whole pit, put together from pictures of the screen
    for(const[n,f]of[['whole',K],['whole_calm',{...K3,c7_calm:1}]]){const u=await q.evaluate(async([f])=>{await P_.start(22,3,f,f.c7_calm?'c7_truck':'c7_bottom',{nohud:true});await Test.run(20);World.player.hidden=true;const W=World,c=makeCanvas(W.map.w*32,W.map.h*32),g=c.getContext('2d'),k=SCREEN.width/GW;for(let y=0;y<W.map.h*TS;y+=VH)for(let x=0;x<W.map.w*TS;x+=VW){W.cam.x=Math.min(x,W.map.w*TS-VW);W.cam.y=Math.min(y,W.map.h*TS-VH);Main.draw();g.drawImage(SCREEN,0,0,GW*k,GH*k,W.cam.x*2,W.cam.y*2,GW,GH);}World.nohud=false;return c.toDataURL();},[f]);fs.writeFileSync(path.join(A.shots,n+'.png'),Buffer.from(u.split(',')[1],'base64'));}
    note('pictures in '+path.resolve(A.shots));}
  await b.close();console.log(`\n${bad?bad+' WRONG':'all good'}, ${((Date.now()-t0)/1000).toFixed(0)} s`);process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
