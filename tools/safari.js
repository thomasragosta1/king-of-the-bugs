// Plays the Safari and the Great Bug-Off (js/chapters/safari.js) the way people do, with fixed dice.
//   the lists      every bug on the card has a way, a home and a place on the map where it can be seen; every rival has a way to play
//   the numbers    three players the others' code can be (careless: walks up to everything · normal · good) in hundreds of contests nobody watches.
//                  Careless hardly ever wins, normal about every second time, good most of the time, and no single way is good enough for everything
//   the 54         every kind on the card is caught once by its own way, with keys and with fingers in turn
//   the visits     whole visits with every ticket: with keys only, with fingers only, and with "Timing hits" off; the bell, the row and the last one
//   the Bug-Offs   every cup, with keys and with fingers; won, lost and with an empty jar; and the whole of chapter 5, won, lost and empty
//   the bells      each of the three, and what the winner gets
//   closed         the game is closed before the first bug, after it, in the bell and in the Bug-Off, and opened again
//   old saves      a save with every flag the safari of 2.6.2 left behind
//   the rest       the gate, the golden guest, the telescope, the duck, everybody you can talk to, the records and the card
//   Afterwards nothing may be stuck, ever: you can walk, nothing is left of the visit, and every bug is where it was said to be.
//   node tools/safari.js [--only numbers,kinds,visits,offs,bells,closed,old,rest] [--n 100] [--seed 7] [--shots dir] [-v]      exit code 1 if anything is wrong
//     --n: how many contests for each player and cup (more is slower and closer), -v prints the numbers and how long everything took
const path=require('path'),fs=require('fs');const A={};process.argv.slice(2).forEach((a,i,l)=>{if(a==='-v')A.v=true;else if(a.startsWith('--'))A[a.slice(2)]=l[i+1]&&!l[i+1].startsWith('-')?l[i+1]:true;});

// ── helpers that live in the page ───────────────────────────
function helpers(){
  const W=World,F=SAF,B=F.BO,hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  /** Every flag the safari of 2.6.2 could leave in a save, in the middle of its life */
  const OLD={contest_done:1,c5_bee_drama:1,c5_done:1,c5_open:1,saf_go:0,saf_on:0,saf_sp:{st:{ladybug:2,bee:1,cricket:3,luna:1},n:9,dry:2,bells:6,won:2,lost:1,last:'spot',by:{three:2,big:1,spot:1,gold:1,sorts:1},streak:0,total:31},saf_rec:{n:5,wins:2,best:88,last:4,lastWas:false,by:{stripes:{id:'bee',gold:false,pts:88},tiny:{id:'springtail',gold:true,pts:61}},cups:{sprout:2,silver:0}},saf_tk:{sprout:1,silver:0,kings:0},saf_bl:0,saf_fin:0,saf_z1:1,saf_z2:1,saf_z3:0,saf_rw0:1,saf_rw1:0,saf_qn:2,saf_q1:1,saf_qual:1,saf_rules:1,saf_met:1,saf_signed:1,saf_in:1,saf_b1:1,saf_i1:1,saf_isilver:1,saf_s1:1,saf_k1:1,saf_c1:1,saf_h1:1,saf_stroll:1,saf_shop1:1,saf_dora:1,saf_ol:2,saf_cup:0,saf_pa:1,saf_dk:2,saf_tel:1,saf_lost1:1,saf_nm:'KEITH',saf_pl:1,saf_p1:1,noTravel:0};
  window.S_={
    said:[],errs:[],
    bad(t){if(!this.errs.includes(t))this.errs.push(t);},
    seed(n){Math.random=seeded(n);},
    async start(o={}){this.lift();Test.fast=false;Test.winAll=true;B.bot=null;B.wipe&&B.wipe();Opts.timing=o.timing!==false;Opts.follower=false;this.said=[];await Test.start({map:o.map||'safarilodge',x:o.x||12,y:o.y||10,flags:Object.assign({contest_done:1,c5_bee_drama:1,c5_done:1,c5_open:1,c9_done:1,gameDone:1,saf_i1:1,saf_isilver:1,saf_ikings:1,saf_b1:1,saf_tk:{sprout:1,silver:1,kings:1}},JSON.parse(JSON.stringify(o.flags||{}))),party:[['stag',o.lv||30]]});G.money=5000;Input.mode=this.fingers?'touch':'keys';},
    // ── hands ──
    ev(k,x,y,id=7){const r=SCREEN.getBoundingClientRect();SCREEN.dispatchEvent(new PointerEvent(k,{clientX:r.left+x*r.width/GW,clientY:r.top+y*r.height/GH,pointerType:'touch',pointerId:id,cancelable:true}));},
    lift(){if(this.fg)this.ev('pointerup',...this.fg);this.fg=null;Input.releaseAll();Input.edge={};Input.hold=Input.tap=Input.drag=null;},
    async tap(x,y){this.ev('pointerdown',x,y);this.fg=[x,y];await this.step(2);this.ev('pointerup',x,y);this.fg=null;await this.step();},
    async tapAt(px,py){const x=(px-W.cam.x)*2,y=(py-W.cam.y)*2;if(x<6||x>GW-6||y<48||y>GH-6||B.onBtn({x,y}))return false;await this.tap(x,y);return true;},
    async key(b,n=1){Input.press(b,'keys');await this.step(n);Input.release(b);await this.step();},
    /** One frame. What people say is written down */
    async step(n=1){for(let i=0;i<n;i++){await Test.run(1,false);if((this.nd=(this.nd||0)+1)%97===0)Main.draw();const d=Dialog.active,t=d&&(d.pages[d.i]||[]).join(' ');if(t&&t!==this._t)this.said.push(t);for(const w of[t!==this._t?t:'',B.big&&B.big.s+' '+(B.big.sub||''),...(B.feed||[]).map(f=>f.txt),...B.riv.map(e=>e.bub&&e.bub.txt)])if(/undefined|NaN|\[object/.test(w||''))this.bad('words: '+w);this._t=t;if(this.watch)this.watch();if(Main.errs&&Main.errs.length)this.bad('error: '+JSON.stringify(Main.errs[0]).slice(0,200));}},
    say(re){return this.said.some(t=>re.test(t.replace(/\*/g,'')));},
    async ok(){if(this.fingers)await this.tap(240,340);else await this.key('a');},
    /** Through everything that is said, and every page that wants a press */
    async talk(max=9000,f){let n=0;while((Script.running||Dialog.active||Scenes.top.name!=='world')&&n++<max){if(f&&f())return true;const a=Dialog.active;if(a&&a.choices&&a.i>=a.pages.length-1){if(!(a.up>20)){if(n%9===0&&!a.up)await this.ok();else await this.step();continue;}const k=this.picks.length?this.picks.shift():0;if(this.fingers&&a.rects){const r=a.rects[k];await this.tap(r[0]+r[2]/2,r[1]+r[3]/2);}else{for(let i=0;i<30&&a.sel!==k;i++)await this.key('down');await this.key('a');}}else if(Scenes.top.name==='saf_net')await this.ring();else if(n%9===0)await this.ok();else await this.step();}if(n>=max){this.bad('stuck in a talk: '+JSON.stringify(Test.where()));return false;}return true;},picks:[],
    /** The close-up: wait for the ring, then press */
    async ring(){const s=Scenes.top;if(s.name!=='saf_net')return;if(s.st==='ring'&&(this.slip?s.pt===8&&Opts.timing:Math.abs(s.ringR()-56)<8))await this.ok();else await this.step();},
    /** A step or two along the way to b. A finger never lands on somebody who stands there: that would be a talk */
    async walk(b,r){const e=B.me,p=B.path(e.x,e.y,(x,y)=>Math.hypot(x-b.x,y-b.y)<=r+.01)||[],o=p.map(c=>[c%B.W,c/B.W|0]);for(const[x,y]of[o[1],o[0],o[2],o[3]].filter(Boolean))if(!W.ents.some(q=>q!==W.player&&!q.b&&Math.abs(q.px/16-x)<1&&y-q.py/16>-2&&y-q.py/16<1)&&await this.tapAt(x*16+8,y*16+9))return;if(o.length&&Math.random()<.2){const p=W.player,d=pick(DIRN),x=p.x+DIRS[d][0]*2,y=p.y+DIRS[d][1]*2;if(B.ok(x,y)&&await this.tapAt(x*16+8,y*16+9))return;}await this.step(2);},
    halt(){for(const d of DIRN)Input.release(d);},
    // ── a head ──
    /** The way to it: tiles from which it can be reached, and the first step */
    dir(b,r){const e=B.me,p=B.path(e.x,e.y,(x,y)=>Math.hypot(x-b.x,y-b.y)<=r+.01);if(!p||!p.length)return null;const W1=B.W;return dirTo(e.x,e.y,p[0]%W1,p[0]/W1|0);},
    /** What somebody who knows how would do about this bug now: go, wait, run, throw or a drop */
    plan(b){const e=B.me,d=hyp(e,b),near=d<=2.01,st=b.st,gift=B.gift(b,e);if(b.held||st==='fly'&&b.way!=='chase')return{};if(gift)return near?{hit:1}:{go:1.5};if(st==='dazed')return{};
      switch(b.way){
        case'freeze':return st!=='calm'?{}:d<=1.6?{hit:1}:{go:1.5};
        case'song':return st==='song'?d<=1.6?{hit:1}:{go:1.5,run:d>2.6}:st==='scue'&&d>7?{go:1.5}:{};
        case'chase':return st==='fly'?{go:1.5,run:1,to:{x:b.to[0],y:b.to[1]}}:d<=1.6?{hit:1}:{go:1.5,run:1};
        case'scare':return b.wise?d<=1.6?{hit:1}:{go:1.5}:{go:1.5,run:1};
        case'wait':{const wet=B.pond.has(b.y*B.W+b.x);if(st==='up'&&near)return{hit:1};if(wet?B.shore(e,b):d<=2.01)return{wait:1};if(st==='up'||st==='cue')return d>4.4?{go:wet?3.4:2}:{};return{go:wet?3.4:2};}
        case'nectar':{if(B.drops.some(q=>hyp(q,b)<=6))return{};if(e.drops>0)return d<=5?{drop:1}:{go:4.8};return d<=2?{hit:1}:{go:1.5};}}
      return d<=1.6?{hit:1}:{go:1.5};},
    /** Do it, with a pad and two buttons or with one finger */
    async act(b,q){const p=W.player,e=B.me;if(q.hit||q.drop||!q.go)this.halt();
      if(!!q.run!==!!B.shoe&&(q.run||q.go)&&!e.act){if(this.fingers){const s=B.btns().find(x=>x.k==='shoe');await this.tap(s.x+24,s.y+24);return;}if(q.run)Input.press('run','keys');else Input.release('run');}
      if(this.fingers){
        if(q.hit){if(p.moving||e.w>0){await this.step();return;}if(W.path)W.path=null;if(!await this.tapAt(b.px+8,b.py+8))await this.key('a');return;}
        if(q.drop){if(p.moving||W.path){if(W.path)await this.tap(240,200);await this.step();return;}const s=B.btns().find(x=>x.k==='drop');await this.tap(s.x+24,s.y+24);return;}
        if(!q.go){if(W.path)await this.tap(240,200);else await this.step();return;}
        if(p.moving||W.path){await this.step();return;}
        const g=q.to||b,wet=B.pond.has(g.y*B.W+g.x);if(!q.to&&hyp(e,b)>3&&!wet&&await this.tapAt(b.px+8,b.py+8-(b.arc||0)))return;await this.walk(g,q.go);return;}
      if(q.hit){if(p.moving||e.w>0)await this.step();else await this.key('a');return;}
      if(q.drop){if(p.moving||e.w>0)await this.step();else await this.key('a');return;}
      if(!q.go){await this.step();return;}
      const d=this.dir(q.to||b,q.go);if(!d){this.halt();await this.step();return;}for(const o of DIRN)if(o!==d&&Input.down[o])Input.release(o);Input.press(d,'keys');await this.step();},
    /** Which one to go for */
    pick(o={}){const e=B.me,V=B.saf,L=B.bugs.filter(b=>!b.held&&!b.yours_no&&(!B.jars()||!e.jar||F.est(b.b,B.theme)>e.jar.v+8)),D=b=>Math.abs(b.x-e.x)+Math.abs(b.y-e.y)+(b.way==='wait'?5:0)+(b.way==='nectar'&&!e.drops?14:0)-(o.row&&V&&V.row&&V.row.id===b.b.id?30:0)+(this.no.get(b)>B.f?99:0);
      if(V&&V.last)return V.last.b.gone?null:V.last.b;if(V&&V.qual){const l=B.bugs.find(b=>b.lesson&&!b.held);if(l)return l;}return L.sort((a,b)=>D(a)-D(b))[0];},no:new Map(),
    /** Play until it is over, or until f says so */
    async play(o={},f){let b=null,t0=0,n=0,goal=null;const max=o.max||40000;this.no=new Map();while(n++<max){if(f&&f())break;if(Script.running||Dialog.active){this.halt();Input.release('run');await this.talk(9000,f);if(W.map.id!=='safaripark')break;continue;}if(Scenes.top.name==='saf_net'){this.halt();await this.ring();continue;}if(W.map.id!=='safaripark'||!B.live())break;
        if(B.ff){this.halt();await this.step();continue;}
        if(o.idle){await this.step(4);continue;}
        if(!b||b.gone||b.held&&b.held!==B.me||B.f-t0>900||B.f%240===0&&!(b.way==='wait')){if(b&&!b.gone&&B.f-t0>900)this.no.set(b,B.f+2400);const c=this.pick(o);if(c!==b){b=c;t0=B.f;}}
        if(!b){// nothing worth it: have a look round
          const e=B.me;if(!goal||Math.abs(goal.x-e.x)+Math.abs(goal.y-e.y)<3||B.f%900===0){const q=pick(B.tiles[pick(['meadow','wood','rocks','look'])]);goal={x:q[0],y:q[1],b:{},way:'walk',st:'calm'};}await this.act(goal,{go:2,to:goal});continue;}
        await this.act(b,this.plan(b));if(this.shot&&B.f%400===0)await this.shot();}
      this.halt();Input.release('run');if(n>=max)this.bad('never over: '+JSON.stringify(Test.where())+' '+JSON.stringify({f:B.f,t:B.t,lim:B.me.lim,sun:B.saf&&B.saf.sun,bell:B.bell&&B.bell.t}));},
    /** Nothing of the park is left, you can walk, and the map is as it was */
    async free(what){await this.talk();const p=W.player;if(B.on||B.saf||B.dusk||B.bugs.length||B.riv.length)this.bad(what+': something of the visit is left');for(const k of['saf_on','saf_go','noTravel','saf_bl','saf_fin'])if(flag(k))this.bad(what+': the flag '+k+' is still '+JSON.stringify(flag(k)));if(MAPS.safaripark.npcs.some(n=>n.safbug||/^(sb\d+)$/.test(n.id)))this.bad(what+': bugs are left on the map');
      const x=p.x,y=p.y,f=this.fingers;this.fingers=false;for(const d of['left','right','up','down']){await this.key(d,14);await this.talk();if(p.x!==x||p.y!==y)break;}this.fingers=f;if(W.player.x===x&&W.player.y===y&&W.map.id==='safarilodge')this.bad(what+': you can\'t walk');},
    bugsOwned:()=>G.party.length+G.box.length,

    // ── the lists ──
    lists(){const T=()=>B.tiles;B.map();for(const id of F.CARD){if(!F.WAY[id])this.bad(id+' has no way');if(!F.homeOf(id))this.bad(id+' has no home');}for(const h in F.HAB){if(T()[h].length<12)this.bad(h+': hardly a place to be seen in');for(const l of F.HAB[h].list)if(!F.WAY[l[0]]||!F.SP[l[0]]&&l[0]!=='potato')this.bad(h+': '+l[0]+' has no way');}
      for(const k of['CAST3','VISIT3'])for(const c in F[k])for(const w of F[k][c])if(!F.PLAY[w])this.bad(w+' does not know how to play');const n={};for(const id of F.CARD)n[F.WAY[id]]=(n[F.WAY[id]]||0)+1;if(Object.keys(n).length!==7)this.bad('there are '+Object.keys(n).length+' ways');return n;},
    lab(kind,cup,bot,n,o={}){let first=0,empty=0;for(let i=0;i<n;i++){const r=B.lab(Object.assign({kind,cup,bot,n:i},o));if(r.first)first++;if(r.empty)empty++;}return{first:first/n*100,empty:empty/n*100};},
    trip(cup,bot,n){const s={got:0,rare:0,bell:0,last:0};for(let i=0;i<n;i++){const r=B.lab({kind:'visit',cup,bot,n:i});for(const k in s)s[k]+=r[k];}for(const k in s)s[k]=+(s[k]/n).toFixed(2);return s;},

    // ── each kind by its own way ──
    async kind(id,at){const V=B.saf;for(const b of[...B.bugs])B.drop(b);B.drops=[];for(const e of B.riv)e.w=1e9;V.belled=true;V.sun=0;V.eve=0;V.row=null;Object.assign(B.me,{lim:9,drops:3,w:0,act:0});B.few=true;W.path=null;const h=F.homeOf(id),T=B.tiles[h];let ways=[],tries=0;
      const put=()=>{const Q=T.filter(t=>B.reach[t[1]*B.W+t[0]]||h==='pond'),[x,y]=pick(Q),L=[];for(let j=y-8;j<=y+8;j++)for(let i=x-8;i<=x+8;i++){const d=Math.hypot(i-x,j-y);if(d>=5&&d<=7&&B.ok(i,j)&&B.inGlass(i,j)===B.inGlass(x,y)&&!W.exitAt(i,j))L.push([i,j]);}if(!L.length)return null;const[u,v]=pick(L);W.place(W.player,u,v);W.snapCam();B.me.x=u;B.me.y=v;B.me.still=0;return B.spawn(h,{id,T:[[x,y]],first:1,gold:false});};
      let b=null,n=0,was='';const had=V.got.length;while(V.got.length===had&&tries<9&&n++<9000){if(Script.running||Dialog.active){await this.talk();continue;}if(Scenes.top.name==='saf_net'){await this.ring();continue;}if(!b||b.gone){b=put();tries++;if(!b)continue;}Object.assign(B.me,{lim:9});if(V.sun>3000)V.sun=0;const st=b.st;await this.act(b,this.plan(b));if(b.held===B.me&&!was)was=st;if(!b.held&&V.got.length===had)was='';}
      this.halt();Input.release('run');if(V.got.length===had){this.bad(id+' ('+F.WAY[id]+') was never caught in '+tries+' tries, '+n+' frames');return null;}if(V.got[had].id!==id)this.bad('caught '+V.got[had].id+' instead of '+id);const right={freeze:['calm'],song:['song','scue'],chase:['pant'],scare:['dead'],wait:['up'],nectar:['drink'],walk:['calm']}[F.WAY[id]];if(was&&!right.includes(was)&&!['calm'].includes(was))ways.push(was);return{id,tries,n,was};},
    // ── whole afternoons ──
    /** Buy a ticket from Mr. Bunting, play it to the end, and look whether everything adds up */
    async visit(cup,o={}){const name=`visit (${cup}, ${this.fingers?'fingers':'keys'}${o.timing===false?', timing off':''})`;await this.start(Object.assign({},o,{flags:Object.assign({saf_tk:{sprout:0,silver:0,kings:0}},o.flags)}));const n0=this.bugsOwned(),m0=G.money;this.slip=!!o.slip;let V=null;
      Script.run(s=>SAF.buySafari(s));this.picks=[['kings','silver','sprout'].indexOf(cup)];await this.talk();V=B.saf;if(!V){this.bad(name+': it never began');return;}if(V.cup!==cup)this.bad(name+': the ticket was for '+V.cup);if(G.money!==m0-F.TICK[cup].price)this.bad(name+': the ticket cost '+(m0-G.money));if(B.me.lim!==F.TICK[cup].nets)this.bad(name+': '+B.me.lim+' nets');
      const seen={};let thrown=0;this.watch=()=>{if(!B.saf)return;if(B.bell)seen.bell=B.bell.kind;if(B.saf.last)seen.last=1;if(B.me.lim<0)this.bad(name+': fewer than no nets');};await this.play(o);this.watch=null;await this.free(name);
      if(!seen.bell)this.bad(name+': the bell never rang');if(!seen.last)this.bad(name+': there was no last one');if(this.bugsOwned()-n0!==V.got.length)this.bad(name+`: ${V.got.length} bugs caught, ${this.bugsOwned()-n0} at home`);const S=flag('saf_sp');if(!S||S.n!==1||S.bells!==1)this.bad(name+': the card says '+JSON.stringify(S));if(W.map.id!=='safarilodge')this.bad(name+': you end up in '+W.map.id);if(V.place===1!==(S.won===1))this.bad(name+': the bell was won and not counted, or the other way round');if(G.money>m0)this.bad(name+': somebody got rich');
      return{got:V.got.length,rare:V.got.filter(b=>F.SP[b.id][0]).length,bell:V.kindWas,place:V.place,last:V.last&&V.last.won,frames:W.t};},
    /** Exactly one bell, from ring to results */
    async bell(kind,win){const name=`the bell ${kind} (${win?'won':'lost'})`;await this.start();Script.run(s=>SAF.goSafari(s,'sprout'));await this.talk();const V=B.saf,had=B.me.lim;V.kind=kind;V.sun=V.at+1;let t=0,ended=null;const prize=JSON.stringify(G.bag);
      await this.play({},()=>B.bell&&B.bell.t>120);if(!B.bell){this.bad(name+': it never rang');return;}if(B.bell.kind!==kind)this.bad(name+': it is '+B.bell.kind);if(B.all().length!==4||B.all().some(e=>e.lim>5))this.bad(name+': not four people with five nets');const left=B.bell.keep.lim;
      if(kind==='jar'){for(const e of B.all())e.jar=null;B.me.jar=F.mkBug(win?'luna':'slug',{gold:win});B.me.jar.v=win?F.est(B.me.jar,B.theme):5;for(const e of B.riv){e.jar=F.mkBug('ladybug',{sz:.2});e.jar.v=20;}}else for(const e of B.all()){e.v=e.you?win?9:0:4;e.sorts=new Set();}
      for(const e of B.all())e.lim=0;await this.play({},()=>!V.bell);await this.talk();const S=flag('saf_sp')||{};if(V.place!==(win?1:kind==='jar'?4:4))this.bad(name+': place '+V.place);if(!!S.won!==!!win||(S.bad||0)!==(win?0:1)||S.last!==kind||!S.by||S.by[kind]!==1)this.bad(name+': written down as '+JSON.stringify(S));if(B.me.lim!==left+(win?2:0))this.bad(name+`: ${left} nets before, ${B.me.lim} after`);if(JSON.stringify(G.bag)===prize)this.bad(name+': no prize');if(B.jar)this.bad(name+': the jar is still there');Script.run(s=>SAF.goHome(s));await this.free(name);},
    /** One Bug-Off. end: natural · won · lost · empty */
    async off(cup,th,end='natural',o={}){const five=o.first,name=`Bug-Off (${five?'chapter 5':cup}, ${this.fingers?'fingers':'keys'}, ${end}${o.timing===false?', timing off':''})`;await this.start(Object.assign({},o,{flags:five?{contest_done:0,c5_bee_drama:0,c5_done:0,c9_done:0,gameDone:0,saf_met:1,saf_signed:1,saf_q1:0,saf_i1:0,saf_b1:0,saf_tk:0,chapter:5}:o.flags}));const m0=G.money;
      if(five){W.place(W.player,9,2);if(this.fingers){await this.tapAt(9*16+8,1*16+8);await this.step(20);}else await this.key('up',20);await this.talk();if(!B.saf||!B.saf.qual){this.bad(name+': the two bugs never came');return;}if(B.btns().length!==1)this.bad(name+': more than a shoe to press');await this.play({},()=>B.on);if(flag('saf_qual')!==1&&!flag('saf_qual'))this.bad(name+': the two bugs were not counted');}
      else Script.run(s=>F.start(s,cup,F.TH[th]));await this.talk();if(!B.on){this.bad(name+': it never began: '+JSON.stringify(Test.where()));return;}if(B.riv.length!==3)this.bad(name+': '+B.riv.length+' others');if(five&&B.riv.map(e=>e.rid).sort().join()!=='jesse,margo,pip')this.bad(name+': against '+B.riv.map(e=>e.rid));
      if(end==='natural')await this.play({});else{if(Opts.timing)await this.play({idle:1},()=>B.t>200);const jar=(id,g)=>{const b=F.mkBug(id,{gold:!!g,sz:.9});b.v=F.est(b,B.theme);return b;};B.me.jar=end==='empty'?null:end==='won'?jar('luna',1):jar('slug');if(end==='lost')B.me.jar.cond=1;for(const e of B.riv){e.p=Object.assign({},e.p,{open:()=>false});e.jar=jar(end==='won'?'slug':'hercules');}B.t=B.total-(Opts.timing?90:0);await this.play({idle:1});}
      await this.talk();await this.free(name);const r=flag('saf_rec');if(!flag('contest_done')||!r||r.n!==(o.flags&&o.flags.saf_rec?o.flags.saf_rec.n+1:1))this.bad(name+': not written down: '+JSON.stringify(r));if(!r)return;if(five&&!flag('c5_bee_drama'))this.bad(name+': no bee');if(end==='won'&&r.last!==1||(end==='lost'||end==='empty')&&r.last===1)this.bad(name+': place '+r.last);if(r.last!==1&&!(r.bad>0))this.bad(name+': the lost one is not counted');const purse={sprout:five?[600,400,250,120]:[200,90,50,30],silver:[400,180,90,50],kings:[600,270,130,70]}[cup][r.last-1];if(!five&&G.money-m0!==purse)this.bad(name+`: ${G.money-m0} coins for place ${r.last}`);if(five&&(!G.bag.growjelly||G.money-m0<purse))this.bad(name+': the prizes of chapter 5 are missing');
      return{place:r.last,best:r.best};},
    // ── closed and opened again ──
    async reopen(){const was=G,d=JSON.parse(JSON.stringify(Object.assign({},G,{map:W.map.id,x:W.player.x,y:W.player.y})));this.lift();G=Object.assign(freshState(),d);void was;await Test.start({map:d.map,x:d.x,y:d.y,keep:1});},
    async closed(when){const name='closed '+when;await this.start({flags:{saf_tk:{sprout:0,silver:0,kings:0}}});const T=()=>flag('saf_tk').sprout,ask=()=>!!(Dialog.active&&Dialog.active.choices);
      if(when==='in the Bug-Off'){Script.run(s=>F.start(s,'sprout',F.TH[1]));await this.talk();await this.play({},()=>B.t>300);await this.reopen();for(let i=0;i<2000&&!ask();i++)await(i%9?this.step():this.ok());if(!ask()||!/Start over/.test(this._t||''))this.bad(name+': '+this._t);this.picks=[1];await this.free(name);return;}
      if(when==='in chapter 5'){Object.assign(G.flags,{contest_done:0,c5_bee_drama:0,saf_met:1,saf_signed:1});Script.run(s=>F.goSafari(s,'sprout',{qual:true}));await this.talk();await this.play({},()=>B.saf&&B.saf.got.length===1&&!B.me.act);await this.reopen();for(let i=0;i<2000&&!ask();i++)await(i%9?this.step():this.ok());if(!/other/.test(this._t||''))this.bad(name+': '+this._t);this.picks=[0];await this.talk();if(!B.saf||!B.saf.qual||B.saf.got.length!==1)this.bad(name+': the first bug is gone');await this.play({},()=>B.on);if(!B.on)this.bad(name+': the Bug-Off never came');B.wipe();setFlag('saf_on',0);setFlag('noTravel',0);setFlag('saf_go',0);return;}
      Script.run(s=>F.goSafari(s,'sprout'));await this.talk();const n0=this.bugsOwned();if(when==='before the first bug')await this.step(120);else if(when==='after the first bug')await this.play({},()=>B.saf.got.length>0&&!B.me.act);else{B.saf.sun=B.saf.at+1;await this.play({},()=>B.bell&&B.bell.t>200);}
      const got=B.saf.got.length,n1=this.bugsOwned();await this.reopen();for(let i=0;i<2000&&!ask();i++)await(i%9?this.step():this.ok());if(W.map.id!=='safarilodge')this.bad(name+': you wake in '+W.map.id);if(this.bugsOwned()!==n1||n1-n0!==got)this.bad(name+': a bug is missing');if(T()!==(when==='before the first bug'?1:0))this.bad(name+': tickets '+T());this.picks=[1];await this.free(name);},
    /** A save from before all this */
    async old(){for(const o of[{},{saf_on:'safari',saf_go:{cup:'silver',used:88,net:1,got:3,belled:1}},{saf_on:'safari',saf_go:{cup:'sprout',used:139,net:1}},{saf_on:'sprout'},{saf_fin:{pl:6,pts:41,cup:'sprout',th:'stripes',who:['tomi','margo','pip','sal','pettibone','you','jesse'],jar:{id:'bee',lv:18,gold:false,sz:.4,cond:3},firstWin:false,best:false},saf_on:'sprout'}]){const name='an old save '+JSON.stringify(o).slice(0,60);await this.start({map:o.saf_on?'safaripark':'safarilodge',x:o.saf_on?30:12,y:o.saf_on?41:10,flags:Object.assign({},OLD,o)});this.picks=[1];await this.step(4);await this.free(name);
        for(const k of['saf_wall','saf_spot','saf_page']){Script.run(s=>s.scene(k));await this.step(4);Main.draw();for(let i=0;i<8;i++){if(Scenes.top.name==='world')break;await this.key(i%2?'a':'b');await this.step(40);}if(Scenes.top.name!=='world'){this.bad(name+': '+k+' does not close');Scenes.pop();}}}
      await this.visit('sprout',{flags:Object.assign({},OLD,{saf_tk:{sprout:0,silver:0,kings:0},saf_sp:0})});await this.start({flags:OLD});Script.run(s=>F.goSafari(s,'sprout'));await this.talk();await this.play();await this.free('an old card');const S=flag('saf_sp');if(S.n!==10||S.bells!==7||S.st.luna!==1)this.bad('an old card is now '+JSON.stringify(S));},
    /** Everything around it */
    async rest(){
      // the gate: with a new ticket, and with a used one
      await this.start({flags:{saf_tk:{sprout:0,silver:0,kings:0}}});const gate=async()=>{await this.step(50);W.place(W.player,30,46);await this.key('down',30);};Script.run(s=>F.goSafari(s,'sprout'));await this.talk();this.picks=[1];await gate();await this.free('back through the gate at once');if(flag('saf_tk').sprout!==1)this.bad('the ticket is not as good as new');
      Script.run(s=>F.goSafari(s,'sprout'));await this.talk();await this.play({},()=>B.saf.got.length>0&&!B.me.act);this.picks=[0];await gate();await this.talk();if(!B.saf)this.bad('Keep looking sends you home');this.picks=[1];await gate();await this.free('home early');if(flag('saf_tk').sprout!==1||flag('saf_sp').n!==1)this.bad('home early: '+JSON.stringify([flag('saf_tk'),flag('saf_sp')]));
      // the golden guest costs a net
      await this.start();Script.run(s=>F.goSafari(s,'sprout'));await this.talk();const g=W.mk({id:'po_gold',kind:'npc',x:30,y:40,dir:'down',sprite:'pip',def:{id:'po_gold',x:30,y:40,talk:async s=>{await s.wild('bee',30,{gold:true});}}}),n=B.me.lim;Script.run(s=>g.def.talk(s,g));await this.talk();if(B.me.lim!==n-1||!B.saf.got.some(b=>b.gold&&b.id==='bee'))this.bad('the golden guest: '+JSON.stringify([n,B.me.lim,B.saf.got.map(b=>b.id)]));
      // everything you can read or talk to out there, twice
      for(const o of[...W.objs])if(o.o.talk&&!/gate|turn/.test(o.type||'')){for(let k=0;k<2;k++){Script.run(s=>o.o.talk(s,o));this.picks=[0];await this.talk();if(!B.saf)break;}if(!B.saf)break;}for(const e of[...B.riv])for(let k=0;k<5;k++){Script.run(s=>e.def.talk(s,e));await this.talk();}if(!B.saf)this.bad('something in the park ended the visit');else{Script.run(s=>F.goHome(s));await this.free('talking');}
      // no nets for the jar: patched ones, again and again, and nobody waits for ever
      await this.start();Script.run(s=>F.start(s,'sprout',F.TH[0]));await this.talk();B.me.lim=0;await this.play({idle:1},()=>B.me.lim>0);if(B.me.lim!==1)this.bad('no patched net');B.me.lim=0;await this.play({idle:1},()=>B.me.lim>0);if(B.me.lim!==1)this.bad('no second patched net');B.me.jar=F.mkBug('bee');B.me.jar.v=50;B.me.lim=0;const t=B.t,w=W.t;await this.play({idle:1},()=>!B.on);if(W.t-w>900)this.bad('nets gone and jar full: '+(W.t-w)+' frames until the horn');await this.free('patched');
      // somebody else's game over the top of a visit
      await this.start();Script.run(s=>F.goSafari(s,'sprout'));await this.talk();await this.step(60);await Test.start({map:'safaripark',x:30,y:41,flags:{contest_done:1}});await this.step(5);await this.free('another game');},
    OLD,
  };
}
module.exports={helpers};if(require.main!==module)return;

const {chromium}=require('playwright');
(async()=>{const T0=Date.now(),only=A.only&&A.only!==true?String(A.only).split(','):null,want=k=>!only||only.includes(k),N=+A.n||60,seed=+A.seed||7;const bad=[],lines=[];
  const browser=await chromium.launch();
  const page=async()=>{const p=await browser.newPage({viewport:{width:480,height:432}});p.on('pageerror',e=>bad.push('page error: '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error')bad.push('console: '+m.text().slice(0,200));});await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?test');await p.waitForFunction(()=>window.Test&&Test.manual);await p.evaluate(helpers);await p.evaluate(s=>S_.seed(s),seed);return p;};
  /** One job in a page of its own: whatever it complains about is written down under its name */
  const job=async(name,f)=>{if(!want(name))return;const t=Date.now(),p=await page();try{await f(p);for(const e of await p.evaluate(()=>S_.errs))bad.push(name+': '+e);}catch(e){bad.push(name+': '+String(e.message).slice(0,400));}if(A.shots)await p.evaluate(()=>Main.draw()).then(()=>p.screenshot({path:path.join(A.shots,name+'.png')})).catch(()=>{});await p.close();if(A.v)lines.push(`${name.padEnd(9)} ${((Date.now()-t)/1000).toFixed(1)} s`);};
  const ok=(c,t)=>{if(!c)bad.push(t);};

  const jobs=[
    // the numbers. The limits leave room for the dice: with 60 contests one player is easily 7 points off
    ()=>job('numbers',async p=>{await p.evaluate(()=>S_.start({map:'safaripark',x:30,y:41}));const w=await p.evaluate(()=>S_.lists());if(A.v)lines.push('ways on the card: '+Object.entries(w).map(([k,n])=>k+' '+n).join(', '));
      for(const[kind,cup,n]of[['five','sprout',N*2],['sorts','sprout',N],['jar','sprout',N],['five','kings',N],['off','sprout',N]]){const r={};for(const bot of['careless','normal','good'])r[bot]=await p.evaluate(a=>S_.lab(...a),[kind,cup,bot,n]);if(A.v)lines.push(`${kind} ${cup}: first place careless ${r.careless.first.toFixed(0)}%, normal ${r.normal.first.toFixed(0)}%, good ${r.good.first.toFixed(0)}%`);
        const hard=cup==='kings';ok(r.careless.first<=24,`${kind} ${cup}: walking up to everything wins ${r.careless.first.toFixed(0)}%`);ok(r.normal.first>=(hard?16:32)&&r.normal.first<=(hard?55:66),`${kind} ${cup}: a normal player wins ${r.normal.first.toFixed(0)}%`);ok(r.good.first>=(hard?48:55),`${kind} ${cup}: a good player only wins ${r.good.first.toFixed(0)}%`);ok(r.good.first>=r.normal.first+4&&r.normal.first>r.careless.first,`${kind} ${cup}: playing well does not pay`);}
      for(const way of await p.evaluate(()=>SAF.PLANS)){const r=await p.evaluate(a=>S_.lab(...a),['five','sprout','good',Math.max(30,N>>1),{fix:way}]);if(A.v)lines.push(`only ${way}: ${r.first.toFixed(0)}%`);ok(r.first<=50,`${way} for everything wins ${r.first.toFixed(0)}%`);}
      const v=await p.evaluate(()=>['careless','normal','good'].map(b=>S_.trip('sprout',b,8)));if(A.v)v.forEach((s,i)=>lines.push('a visit, '+['careless','normal','good'][i]+': '+JSON.stringify(s)));ok(v[0].got<v[1].got&&v[1].got<=v[2].got+3,'visits: '+JSON.stringify(v));}),
    ()=>job('kinds',async p=>{for(const f of[false,true]){const r=await p.evaluate(async f=>{S_.fingers=f;await S_.start();Script.run(s=>SAF.goSafari(s,'kings'));await S_.talk();const o=[];for(const[i,id]of SAF.CARD.entries())if((i%2===1)===f)o.push(await S_.kind(id));return o;},f);if(A.v)lines.push((f?'fingers: ':'keys: ')+r.filter(Boolean).map(q=>q.id+(q.tries>1?' '+q.tries:'')).join(', '));}}),
    ()=>job('visits',async p=>{const L=[['sprout',false,{}],['silver',true,{}],['kings',false,{row:true}],['sprout',true,{timing:false}],['kings',true,{slip:true}],['silver',false,{timing:false}]];for(const[cup,f,o]of L){const r=await p.evaluate(async([c,f,o])=>{S_.fingers=f;return await S_.visit(c,o);},[cup,f,o]);if(A.v)lines.push(`${cup} by ${f?'fingers':'keys'} ${JSON.stringify(o)}: ${JSON.stringify(r)}`);}}),
    ()=>job('offs',async p=>{const L=[['sprout',1,'natural',false,{}],['silver',2,'natural',true,{}],['kings',3,'natural',false,{}],['sprout',4,'natural',true,{timing:false}],['sprout',5,'won',false,{}],['silver',6,'lost',false,{}],['kings',0,'empty',false,{}],['sprout',0,'natural',false,{first:1}],['sprout',0,'won',true,{first:1}],['sprout',0,'lost',false,{first:1}],['sprout',0,'empty',true,{first:1,timing:false}]];for(const[cup,th,end,f,o]of L){const r=await p.evaluate(async([c,t,e,f,o])=>{S_.fingers=f;return await S_.off(c,t,e,o);},[cup,th,end,f,o]);if(A.v)lines.push(`Bug-Off ${cup} ${end} by ${f?'fingers':'keys'} ${JSON.stringify(o)}: ${JSON.stringify(r)}`);}}),
    ()=>job('bells',async p=>{for(const k of['five','sorts','jar'])for(const w of[true,false])await p.evaluate(([k,w])=>S_.bell(k,w),[k,w]);}),
    ()=>job('closed',async p=>{for(const w of['before the first bug','after the first bug','in the bell','in the Bug-Off','in chapter 5'])await p.evaluate(w=>S_.closed(w),w);}),
    ()=>job('old',async p=>{await p.evaluate(()=>S_.old());}),
    ()=>job('rest',async p=>{await p.evaluate(()=>S_.rest());}),
  ];
  await Promise.all(jobs.map(j=>j()));
  await browser.close();for(const l of lines)console.log(l);for(const b of[...new Set(bad)])console.log('WRONG  '+b);console.log(`${bad.length?'✗ '+new Set(bad).size+' wrong':'✓ the safari'} · ${((Date.now()-T0)/1000).toFixed(0)} s`);process.exit(bad.length?1:0);})().catch(e=>{console.error(e);process.exit(2);});
